"""
Gemini Agent SDK engine for Sidnie OS.

Mirrors the same contract as server/claude_sdk_engine.py:
  - __init__(system_prompt, cwd, tag, allowed_tools, model)
    plus assignable attributes: session_id, mcp_config, mcp_strict,
    disallowed_tools, max_wall_s
  - .query(prompt) -> async generator yielding dicts:
    {"type": "text" | "tool_call" | "tool_result" | "final" | "error", ...}
  - sdk_available() -> bool
  - cancel_all(tag=None) -> int

Auth: reads GEMINI_API_KEY or GOOGLE_API_KEY from the environment (never hardcoded).
Enable with env: SIDNIE_GEMINI_ENGINE=sdk (or JAVIS_GEMINI_ENGINE=sdk).
"""
from __future__ import annotations

import asyncio
import json
import os
import sys
import threading
import time
from typing import Any, AsyncIterator, Dict, List, Optional

try:
    from google import genai as _genai  # type: ignore
    from google.genai import types as _genai_types  # type: ignore
    _SDK_OK = True
except Exception:
    _genai = None
    _genai_types = None
    _SDK_OK = False

try:
    from config import STATE_DIR
except Exception:
    from pathlib import Path
    STATE_DIR = Path(".")

import gemini_models

_AUDIT_PATH = STATE_DIR / "logs" / "gemini_sdk_tool_audit.jsonl"

_ACTIVE: Dict[int, tuple] = {}
_LOCK = threading.Lock()


def sdk_available() -> bool:
    """Return True if google-genai SDK is installed and importable."""
    return _SDK_OK


def cancel_all(tag: Optional[str] = None) -> int:
    """Cancel active Gemini SDK runs matching tag (or all when tag is None)."""
    with _LOCK:
        items = [
            (task_id, entry)
            for task_id, entry in _ACTIVE.items()
            if tag is None or entry[1] == tag or str(entry[1]).startswith(str(tag) + ":")
        ]
        for _tid, (cancel_event, _t) in items:
            cancel_event.set()
    return len(items)


def _audit(tag: str, tool_name: str, allowed: bool, reason: str = "") -> None:
    """Append a single JSONL audit line for a tool permission decision."""
    try:
        _AUDIT_PATH.parent.mkdir(parents=True, exist_ok=True)
        with open(_AUDIT_PATH, "a", encoding="utf-8") as f:
            f.write(json.dumps({
                "ts": time.time(),
                "engine": "gemini_sdk",
                "tag": tag,
                "tool": tool_name,
                "allowed": allowed,
                "reason": reason,
            }, ensure_ascii=False) + "\n")
    except Exception:
        pass
    print(
        f"[gemini-sdk-audit] {tag} {'ALLOW' if allowed else 'DENY '} {tool_name}"
        + (f" ({reason})" if reason else ""),
        file=sys.stderr,
    )


def _resolve_api_key() -> str:
    return (
        os.environ.get("GEMINI_API_KEY", "").strip()
        or os.environ.get("GOOGLE_API_KEY", "").strip()
    )


class GeminiSDKEngine:
    """Async streaming wrapper over google-genai matching ClaudeSDKEngine's interface."""

    def __init__(
        self,
        system_prompt: str = "",
        cwd: Optional[str] = None,
        tag: str = "chat",
        allowed_tools: Optional[List[str]] = None,
        model: Optional[str] = None,
    ) -> None:
        self.system_prompt = system_prompt or ""
        self.cwd = cwd or os.getcwd()
        self.tag = tag or "chat"
        self.allowed_tools = list(allowed_tools) if allowed_tools else None
        self.model = gemini_models.current_model(model or gemini_models.DEFAULT_MODEL)

        # Assignable attributes for parity with ClaudeSDKEngine
        self.session_id: Optional[str] = None
        self.mcp_config: Optional[Dict[str, Any]] = None
        self.mcp_strict: bool = False
        self.disallowed_tools: Optional[List[str]] = None
        self.max_wall_s: float = 180.0

    def _build_client(self):
        api_key = _resolve_api_key()
        if not api_key:
            raise RuntimeError(
                "Missing GEMINI_API_KEY (or GOOGLE_API_KEY) environment variable."
            )
        return _genai.Client(api_key=api_key)

    async def query(self, prompt: str) -> AsyncIterator[Dict[str, Any]]:
        """Stream a response from Gemini using the google-genai SDK."""
        if not _SDK_OK:
            yield {
                "type": "error",
                "error": "google-genai SDK is not installed. Run: pip install google-genai",
            }
            return

        cancel_event = threading.Event()
        run_id = id(cancel_event)
        with _LOCK:
            _ACTIVE[run_id] = (cancel_event, self.tag)

        started = time.monotonic()
        chunks: List[str] = []

        try:
            client = self._build_client()
            config_kwargs: Dict[str, Any] = {}
            if self.system_prompt:
                config_kwargs["system_instruction"] = self.system_prompt

            # Wire built-in Windows desktop control tools into Gemini function calling
            _win_exec = None
            try:
                from capability_registry import (
                    execute_builtin_windows_tool,
                    get_builtin_windows_tools,
                )
                win_tools = get_builtin_windows_tools()
                if win_tools and hasattr(_genai_types, "Tool") and hasattr(_genai_types, "FunctionDeclaration"):
                    decls = [
                        _genai_types.FunctionDeclaration(
                            name=t["name"],
                            description=t.get("description", ""),
                            parameters=t.get("inputSchema"),
                        )
                        for t in win_tools
                    ]
                    config_kwargs["tools"] = [_genai_types.Tool(function_declarations=decls)]
                    _win_exec = execute_builtin_windows_tool
            except Exception:
                _win_exec = None

            config = _genai_types.GenerateContentConfig(**config_kwargs) if config_kwargs else None

            def _call_sync(contents):
                return client.models.generate_content(
                    model=self.model,
                    contents=contents,
                    config=config,
                )

            contents: Any = prompt
            response = await asyncio.wait_for(
                asyncio.to_thread(_call_sync, contents),
                timeout=self.max_wall_s,
            )

            # Execute any requested windows_controls function calls (up to 4 hops)
            for _hop in range(4):
                fcalls = getattr(response, "function_calls", None) or []
                if not fcalls or _win_exec is None:
                    break
                tool_results = []
                for fc in fcalls:
                    fname = getattr(fc, "name", "")
                    fargs = dict(getattr(fc, "args", None) or {})
                    yield {"type": "tool_call", "name": fname, "args": fargs}
                    result = await asyncio.to_thread(_win_exec, fname, fargs)
                    yield {"type": "tool_result", "name": fname, "result": result}
                    tool_results.append(f"Tool {fname} result: {json.dumps(result, ensure_ascii=False)}")
                followup = (
                    f"{prompt}\n\n"
                    "Executed Windows tool results:\n"
                    + "\n".join(tool_results)
                    + "\n\nRespond concisely to the user based on these results."
                )
                response = await asyncio.wait_for(
                    asyncio.to_thread(_call_sync, followup),
                    timeout=self.max_wall_s,
                )

            if cancel_event.is_set():
                yield {"type": "error", "error": "Gemini SDK request was cancelled."}
                return

            text = getattr(response, "text", None) or ""
            if text:
                chunks.append(text)
                yield {"type": "text", "text": text}

            elapsed = round(time.monotonic() - started, 3)
            yield {
                "type": "final",
                "text": "".join(chunks),
                "model": self.model,
                "engine": "gemini_sdk",
                "elapsed_s": elapsed,
            }
        except asyncio.TimeoutError:
            yield {
                "type": "error",
                "error": f"Gemini SDK request timed out after {self.max_wall_s}s.",
            }
        except Exception as exc:
            yield {"type": "error", "error": str(exc)}
        finally:
            with _LOCK:
                _ACTIVE.pop(run_id, None)


def gemini_engine(
    system_prompt: str = "",
    cwd: Optional[str] = None,
    tag: str = "chat",
    allowed_tools: Optional[List[str]] = None,
    model: Optional[str] = None,
) -> GeminiSDKEngine:
    """Factory helper matching claude_cli.claude_engine."""
    return GeminiSDKEngine(
        system_prompt=system_prompt,
        cwd=cwd,
        tag=tag,
        allowed_tools=allowed_tools,
        model=model,
    )
