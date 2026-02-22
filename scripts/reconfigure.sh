#!/bin/bash
docker rm -f wetty-local

docker run -d --name wetty-local --restart unless-stopped --add-host=dev-desktop.internal:host-gateway -p 3000:3000 wetty-local --ssh-host dev-desktop.internal --ssh-user ${WETTY_USER} --command "~/.wetty-startup"
