#!/bin/bash

cd ../
docker build . -f containers/wetty/Dockerfile -t wetty-local
