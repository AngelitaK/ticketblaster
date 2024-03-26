FROM python:alpine3.19 as build

WORKDIR /app

COPY src/events.py .
COPY src/requirements.txt .

RUN apk add binutils
RUN pip install pyinstaller
RUN pip3 install --no-cache-dir -r requirements.txt
RUN pyinstaller --onefile events.py

FROM python:alpine3.18

RUN pip install waitress
COPY --from=build /app/dist/events .

ENTRYPOINT [ "./events" ]
