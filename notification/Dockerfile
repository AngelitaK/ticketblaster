FROM python:alpine3.19
WORKDIR /usr/src/app
COPY requirements.txt ./
RUN pip3 install --no-cache-dir -r requirements.txt
COPY ./notification.py .
ENTRYPOINT [ "sh", "-c", "flask --app notification run --host=0.0.0.0" ]



