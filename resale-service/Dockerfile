FROM python:alpine3.19 as build

WORKDIR /app

COPY src/resale.py .
COPY src/requirements.txt .

RUN apk add binutils
RUN pip install pyinstaller
RUN pip3 install --no-cache-dir -r requirements.txt
RUN pyinstaller --onefile resale.py

FROM python:alpine3.18

RUN pip install waitress
RUN apk add curl

COPY --from=build /app/dist/resale .
COPY registration.json .
COPY service-registration.sh .

RUN chmod 777 service-registration.sh

#ENTRYPOINT [ "sh", "-xvc", "./service-registration.sh && ./resale" ]
ENTRYPOINT ["sh", "-c", "./resale"]
