.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara1493 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara1493 demo

grafico:
	./bin/ara1493 grafico > assets/grafico.svg

serve:
	./bin/ara1493 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara1493 grafico > /tmp/ara1493-grafico-check.svg
	diff assets/grafico.svg /tmp/ara1493-grafico-check.svg
	./bin/ara1493 demo > /dev/null
	./bin/ara1493 assess exemplo/missoes.json > /dev/null

clean:
	rm -rf node_modules dist __pycache__ tools/__pycache__
