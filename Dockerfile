FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PORT=7777

WORKDIR /app

COPY requirements-cloud.txt .
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements-cloud.txt

COPY server/ ./server/
COPY dashboard/ ./dashboard/
COPY system/ ./system/
COPY cli/ ./cli/
COPY VERSION env.example ./

RUN mkdir -p memory server/logs

EXPOSE 7777

CMD ["sh", "-c", "uvicorn main:app --app-dir server --host 0.0.0.0 --port ${PORT:-7777}"]
