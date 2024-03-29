FROM python:alpine3.19 as build

WORKDIR /app

COPY src/purchase_resale_ticket.py .
COPY src/requirements.txt .

RUN apk add binutils
RUN pip install pyinstaller
RUN pip3 install --no-cache-dir -r requirements.txt
RUN pyinstaller --onefile purchase_resale_ticket.py

# ENTRYPOINT [ "sh", "-c", "flask --app purchase_resale_ticket run --host=0.0.0.0 --port=5001" ]

FROM python:alpine3.18

RUN pip install waitress
RUN apk add curl

COPY --from=build /app/dist/purchase_resale_ticket .
COPY registration.json .
COPY service-registration.sh .

RUN chmod 777 service-registration.sh

#ENTRYPOINT [ "sh", "-xvc", "./service-registration.sh && ./resale" ]
ENTRYPOINT ["sh", "-c", "./purchase_resale_ticket"]
