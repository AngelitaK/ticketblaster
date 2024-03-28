FROM python:alpine3.19

WORKDIR /app

COPY src/events.py .
COPY src/requirements.txt .

RUN pip3 install --no-cache-dir -r requirements.txt

ENTRYPOINT [ "sh", "-c", "flask --app events run --host=0.0.0.0" ]
