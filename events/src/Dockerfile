FROM python:3.13-rc-alpine3.19

WORKDIR /app

COPY events.py .
COPY requirements.txt .

RUN pip3 install --no-cache-dir -r requirements.txt

ENTRYPOINT[ "flask --app events run --host=0.0.0.0" ]






