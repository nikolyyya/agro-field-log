# Матрица трассируемости

Модели охватывают текущее состояние репозитория. Для промежуточной демонстрации выбран журнал с одним рабочим сценарием. Доступ руководителя и сводный отчёт отмечены как материал следующего этапа. Серверные и интерфейсные компоненты этих функций уже присутствуют в ветке.

## Требования и функции IDEF0

| Артефакт | Где описан | Где реализован |
| --- | --- | --- |
| A0, FR-01–FR-08 | [IDEF0](idef0.md), [требования](project-description.md#функциональные-требования) | React, Django REST Framework, Django Admin, SQLite |
| A1, FR-01–FR-02 | [Вход и профиль](api.md#вход-и-профиль) | [Аутентификация](../backend/field_log/authentication.py), `POST /api/auth/token/`, `GET /api/auth/me/`, [App](../frontend/src/App.js), [LoginPage](../frontend/src/components/LoginPage.jsx) |
| A2, FR-02 и FR-07 | [Справочники и посевы](api.md#справочники-и-посевы) | [Django Admin](../backend/field_log/admin.py), `GET /api/fields/`, `GET /api/seasons/`, `GET /api/plantings/` |
| A3, FR-03–FR-05 | [Журнал](api.md#журнал) | [WorkEntryViewSet](../backend/field_log/views.py), [JournalPage](../frontend/src/pages/JournalPage.jsx), [WorkEntryForm](../frontend/src/components/WorkEntryForm.jsx) |
| A31, FR-05 | [Декомпозиция A3](idef0.md#a3-декомпозиция-ведения-журнала) | `GET /api/work-entries/`, `WorkEntryFiltersSerializer`, фильтры в JournalPage |
| A32, FR-04 | [Декомпозиция A3](idef0.md#a3-декомпозиция-ведения-журнала) | [WorkEntrySerializer](../backend/field_log/serializers.py) и вывод ошибок в WorkEntryForm |
| A33, FR-03 | [Декомпозиция A3](idef0.md#a3-декомпозиция-ведения-журнала) | `WorkEntryViewSet`, таблица `field_log_workentry` |
| A4, FR-06 | [Отчёт](api.md#отчёт) | [CostReportView](../backend/field_log/views.py), `GET /api/reports/costs/`, [ReportPage](../frontend/src/pages/ReportPage.jsx). Демонстрация на следующем этапе |
| FR-08 | [Демонстрация](../README.md#3-демонстрация) | [Миграции](../backend/field_log/migrations/), [seed_demo](../backend/field_log/management/commands/seed_demo.py) |
| NFR-01–NFR-06 | [Описание проекта](project-description.md#нефункциональные-требования) | [Проверки](architecture.md#проверяемые-сценарии), [настройки Django](../backend/config/settings.py), документация и тесты |

## ER и физические таблицы

| Элемент ER-01 | Django-модель | Таблица SQLite |
| --- | --- | --- |
| Поле | `Field` | `field_log_field` |
| Культура | `Crop` | `field_log_crop` |
| Сезон | `Season` | `field_log_season` |
| Посев | `Planting` | `field_log_planting` |
| Запись о работе | `WorkEntry` | `field_log_workentry` |

Общие материалы для строк таблицы — [ER-01 и словарь](data-model.md), [модели](../backend/field_log/models.py) и [создание схемы](../backend/field_log/migrations/0001_initial.py).

## Потоки DFD

| Поток | Где описан | Endpoint или хранилище |
| --- | --- | --- |
| F01/F03, вход и профиль | [DFD-0/DFD-1](dfd.md) | `POST /api/auth/token/`, `GET /api/auth/me/`, D1 |
| F02/F04, токен, профиль или отказ | [DFD-0/DFD-1](dfd.md) | Ответы этих маршрутов, D1 |
| F01/F03 и F02/F04, справочные данные | [DFD-1](dfd.md#dfd-1-обработка-запросов) | Списки и карточки `fields`, `seasons`, `plantings`. Хранилища D2 |
| F01/F03, выборка работ | [DFD-2](dfd.md#dfd-2-обработка-записей-журнала) | `GET /api/work-entries/` и карточка. Хранилища D2, D3 |
| F01, добавление, изменение и удаление | [DFD-2](dfd.md#dfd-2-обработка-записей-журнала) | `POST /api/work-entries/`, `PUT/PATCH/DELETE /api/work-entries/{id}/`. Хранилища D2, D3 |
| F02/F04, журнал, сохранённая запись, статус или ошибка | [DFD-1/DFD-2](dfd.md) | Ответы маршрутов `work-entries` |
| F03/F04, параметры и результаты сводки | [DFD-1](dfd.md#dfd-1-обработка-запросов) | `GET /api/reports/costs/`. Хранилища D2, D3 |
| F05/F06, формы администрирования и ответы | [DFD-0/DFD-1](dfd.md) | `/admin/`. Хранилища D1, D2 |
| D1 → 1.0 и проверки API | [Хранилища](dfd.md#dfd-1-обработка-запросов) | Django Auth, DRF TokenAuthentication, [permissions.py](../backend/field_log/permissions.py) |
| D2 → 3.1/3.2, поля, сезоны, выбранный посев | [DFD-2](dfd.md#dfd-2-обработка-записей-журнала) | `Planting`, `Season`, `WorkEntrySerializer`, `WorkEntryViewSet` |
| 3.2 → 3.3, проверенные поля | [DFD-2](dfd.md#dfd-2-обработка-записей-журнала) | Сериализованные данные DRF из `WorkEntrySerializer` перед сохранением |
| 3.1/3.3/3.4 ↔ D3, чтение и изменение работ | [DFD-2](dfd.md#dfd-2-обработка-записей-журнала) | `WorkEntryViewSet`, `field_log_workentry` |
| D2 и D3 → 4.0, площадь, посевы, затраты | [DFD-1](dfd.md#dfd-1-обработка-запросов) | Связанный запрос ORM в `CostReportView` |

## Задачи BPMN

| Задача BPMN-01 | Исполнитель | Реализация или действие |
| --- | --- | --- |
| Открыть журнал | Агроном | Нажимает «Журнал», [JournalPage](../frontend/src/pages/JournalPage.jsx) загружает списки |
| Заполнить запись | Агроном | Выбирает посев и вводит поля в [WorkEntryForm](../frontend/src/components/WorkEntryForm.jsx) |
| Отправить запись | Агроном | Подтверждает форму, React отправляет `POST /api/work-entries/` |
| Проверить запрос | Система | Проверяет токен, право добавления и данные в Django REST Framework |
| Сохранить работу | Система | Создаёт строку `WorkEntry` при успехе |
| Обновить журнал | Система | Повторно запрашивает `GET /api/work-entries/` |
| Показать ошибку | Система | Возвращает ошибку и выводит её в форме |
| Исправить данные | Агроном | Меняет поля формы и повторно отправляет запрос |

Описание событий и шлюза приведено в [BPMN](bpmn.md). Экспорт сводки, планирование и интеграция с бухгалтерией обозначены в [границах проекта](project-description.md#цель-результат-и-границы) как перспективное развитие.
