FROM debian:bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends blender python3 ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY forma-cycles-bake.py server.py ./
RUN useradd -m -u 10001 forma
USER forma
ENV PORT=10000 PYTHONUNBUFFERED=1 OMP_NUM_THREADS=1
CMD ["python3","server.py"]
