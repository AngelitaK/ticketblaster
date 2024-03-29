FROM mysql:8.3.0

COPY . /docker-entrypoint-initdb.d/

RUN chown -R mysql:mysql /docker-entrypoint-initdb.d/

ENV MYSQL_RANDOM_ROOT_PASSWORD="yes"
