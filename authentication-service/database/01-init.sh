#!/bin/sh

cd /docker-entrypoint-initdb.d/

# Replace placeholders in SQL script with environment variable values
sed "s|DB_ROOT_PASSWORD|${DB_ROOT_PASSWORD}|" 02-schema.sql > tmp
cat tmp > 02-schema.sql
rm tmp
