FROM python:alpine3.19
WORKDIR /usr/src/app
COPY src/requirements.txt ./
RUN pip3 install --no-cache-dir -r requirements.txt
COPY src/notification.py .
ENTRYPOINT [ "sh", "-c", "flask --app notification run --host=0.0.0.0" ]
