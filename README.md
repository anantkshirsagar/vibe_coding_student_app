# Student CRUD Spring Boot Sample

This sample project provides a simple Spring Boot REST API for managing student records.

## Endpoints

- `GET /api/students` - List all students
- `GET /api/students/{id}` - Get a student by ID
- `POST /api/students` - Create a new student
- `PUT /api/students/{id}` - Update an existing student
- `DELETE /api/students/{id}` - Delete a student

## Run

From the project root:

```bash
mvn spring-boot:run
```

## Sample JSON

```json
{
  "name": "Alice",
  "email": "alice@example.com",
  "grade": 90
}
```
