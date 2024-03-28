#!/bin/sh

# Unique service ID and health check URL
echo "Setting Variables"
HOSTNAME="$(hostname)"
HOST_IP="$(hostname -i)"

# Replace placeholders in JSON with actual values
echo "Replacing placeholders"
sed -i "s|hostname|${HOSTNAME}|g; s|host-ip|${HOST_IP}|g" registration.json

# Register the service with Consul
echo "Registering Service"
curl --request PUT --data @registration.json http://consul:8500/v1/agent/service/register
