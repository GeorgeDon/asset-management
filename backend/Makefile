.PHONY: install install-test test test-cov lint format clean help

help:
	@echo "Available commands:"
	@echo "  install        - Install project dependencies"
	@echo "  install-test   - Install test dependencies"
	@echo "  test           - Run tests"
	@echo "  test-cov       - Run tests with coverage report"
	@echo "  lint           - Run linter"
	@echo "  lint-fix       - Run linter with auto-fix"
	@echo "  format         - Format code"
	@echo "  clean          - Clean temporary files"

install:
	pip install -e ".[dev]"

install-test:
	pip install -e ".[test]"

test:
	pytest tests/

test-cov:
	pytest tests/ --cov=app --cov-report=html --cov-report=term

test-unit:
	pytest tests/api tests/models tests/services tests/utils -v

test-api:
	pytest tests/api -v

lint:
	ruff check app/ tests/

lint-fix:
	ruff check --fix app/ tests/

format:
	ruff format app/ tests/

clean:
	rm -rf .pytest_cache
	rm -rf .coverage
	rm -rf htmlcov/
	rm -rf .ruff_cache
	find . -type d -name "__pycache__" -exec rm -rf {} +
	find . -type f -name "*.pyc" -delete
	find . -type f -name "*.pyo" -delete
	find . -type f -name ".coverage" -delete
