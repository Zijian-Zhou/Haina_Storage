# ---- Build the native SM3 library (optional) --------------------------------
FROM python:3.9-slim AS sm3-build
RUN apt-get update \
    && apt-get install -y --no-install-recommends gcc libc6-dev \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /build
COPY strosys/ ./strosys/
# strosys/native/sm3.c is not tracked in git; without it the app falls back to
# the (much slower) pure-Python SM3 implementation.
RUN mkdir -p /out \
    && if [ -f strosys/native/sm3.c ]; then \
           gcc -O2 -fPIC -shared -Wall -Wextra -o /out/libsm3.so strosys/native/sm3.c; \
       else \
           echo "strosys/native/sm3.c not found: using pure-Python SM3"; \
       fi

# ---- Application -------------------------------------------------------------
FROM python:3.9-slim
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1
WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .
COPY --from=sm3-build /out/ /app/strosys/native/
RUN sed -i 's/\r$//' docker/entrypoint.sh && chmod +x docker/entrypoint.sh

EXPOSE 8000
ENTRYPOINT ["docker/entrypoint.sh"]
CMD ["python", "manage.py", "runserver", "0.0.0.0:8000"]
