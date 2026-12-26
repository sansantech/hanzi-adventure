PORT := 8000
LOG := /tmp/hanzi-adventure.log
# Only this game's servers, including older copies started with http.server.
PIDS = $$(for p in $$(lsof -ti tcp:$(PORT) -sTCP:LISTEN); do ps -o command= -p $$p | grep -qE 'serve\.py|http\.server.*dist' && echo $$p; done)

.PHONY: help start stop restart status

help:
	@echo "make start    open the game (replaces any copy already running)"
	@echo "make stop     stop the game"
	@echo "make status   show whether the game is running"

start: stop
	@nohup python3 serve.py >$(LOG) 2>&1 & \
	for i in 1 2 3 4 5 6 7 8 9 10; do \
		sleep 0.3; \
		if [ -n "$(PIDS)" ] && curl -s -o /dev/null http://127.0.0.1:$(PORT)/; then echo "Game is on: http://127.0.0.1:$(PORT)  (make stop to stop)"; exit 0; fi; \
	done; \
	echo "The game did not start:"; cat $(LOG); exit 1

stop:
	@pids="$(PIDS)"; \
	if [ -z "$$pids" ]; then echo "Game is not running."; exit 0; fi; \
	kill $$pids; \
	while kill -0 $$pids 2>/dev/null; do sleep 0.1; done; \
	echo "Game stopped."

restart: start

status:
	@pids="$(PIDS)"; if [ -n "$$pids" ]; then echo "Running: http://127.0.0.1:$(PORT)"; else echo "Not running."; fi
