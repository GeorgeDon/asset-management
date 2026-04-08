.PHONY: dev build down db-migrate db-seed logs clean

dev:
	docker-compose up -d
	docker-compose logs -f backend

build:
	docker-compose build

down:
	docker-compose down

down-v:
	docker-compose down -v

logs:
	docker-compose logs -f

logs-backend:
	docker-compose logs -f backend

logs-frontend:
	docker-compose logs -f frontend

db-migrate:
	docker-compose exec backend alembic upgrade head

db-seed:
	docker-compose exec backend python -m app.db.seed

db-rollback:
	docker-compose exec backend alembic downgrade -1

db-reset: down-v build dev db-migrate db-seed

restart: down dev

clean:
	docker-compose down -v --rmi local || true
	docker system prune -f || true

rebuild:
	docker-compose down
	docker-compose build --no-cache
	docker-compose up -d

help:
	@echo "Asset Management - Available commands:"
	@echo "  make dev       - Start development environment"
	@echo "  make build     - Build Docker images"
	@echo "  make down      - Stop all services"
	@echo "  make down-v    - Stop and remove volumes"
	@echo "  make logs      - Follow all logs"
	@echo "  make db-migrate - Run database migrations"
	@echo "  make db-seed   - Seed database"
	@echo "  make db-reset  - Reset database (dangerous!)"
	@echo "  make restart   - Restart services"
	@echo "  make clean     - Clean up Docker resources"
	@echo "  make rebuild   - Full rebuild without cache"
