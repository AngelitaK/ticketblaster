FROM python:alpine3.19 as build

WORKDIR /usr/src/app

COPY list_resale.py ./
COPY requirements.txt ./

RUN pip3 install --no-cache-dir -r requirements.txt

CMD [ "python", "./list_resale.py" ]
