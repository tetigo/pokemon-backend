# Candidate Interview Project

## Project Overview

Welcome to the interview project! This project is designed to assess your skills in building a backend API using Node.

### Goals

- Understand your proficiency with Node.
- Assess your ability to design and implement a scalable API.
- Evaluate your coding practices and problem-solving approach.

## Installation

```bash
$ npm install
or
$ yarn
```

## (Optional) generate prisma files

```bash
$ npm run prisma generate
or
$ yarn prisma generate

```

## Running the app

```bash
$ npm run start:dev
or
$ yarn start:dev
```

## Test

```bash
$ npm run test
or
$ yarn test
```

## Implemented Features

### Pokemon Module - CRUD Operations

This project implements a complete CRUD (Create, Read, Update, Delete) system for the `pokemons` table, available through both REST API and GraphQL endpoints.

#### Database
- **ORM Used**: Prisma ORM
- **Database**: SQLite (database_prisma.sqlite)
- **Table**: `pokemons` with fields:
  - `id`: Int (Primary Key)
  - `name`: String
  - `type`: String
  - `created_at`: DateTime

#### REST API Endpoints

All REST endpoints are available under the `/pokemon` route:

- **POST /pokemon** - Create a new Pokemon
  - Body: `{ "name": string, "type": string }`
  - Returns: Created Pokemon object

- **GET /pokemon** - List all Pokemons with optional filters
  - Query Parameters:
    - `type` (optional): Filter by Pokemon type
    - `name` (optional): Filter by Pokemon name (partial match)
    - `page` (optional, default: 1): Page number for pagination
    - `limit` (optional, default: 10): Number of items per page
    - `sort` (optional): Sort order - 'asc' or 'desc' (default: 'desc' by created_at)
  - Returns: Array of Pokemon objects

- **GET /pokemon/:id** - Get a single Pokemon by ID
  - Returns: Pokemon object or 404 if not found

- **PUT /pokemon/:id** - Update a Pokemon
  - Body: `{ "name"?: string, "type"?: string }`
  - Returns: Updated Pokemon object or 404 if not found

- **DELETE /pokemon/:id** - Delete a Pokemon
  - Returns: Deleted Pokemon object or 404 if not found

#### GraphQL API

All GraphQL operations are available at `/graphql`:

**Queries:**
- `findManyPokemon(filters: FilterPokemonInput)`: Returns array of Pokemons
  - Filters support: `type`, `name`, `page`, `limit`, `sort`
- `findOnePokemon(id: Int!)`: Returns a single Pokemon by ID

**Mutations:**
- `createOnePokemon(createPokemonInput: CreatePokemonInput!)`: Creates a new Pokemon
- `updateOnePokemon(id: Int!, updatePokemonInput: UpdatePokemonInput!)`: Updates an existing Pokemon
- `deleteOnePokemon(id: Int!)`: Deletes a Pokemon

#### Implemented Features

1. **Complete CRUD Operations**: All required operations (create, read, update, delete) are implemented
2. **Dual API Support**: Both REST and GraphQL endpoints available
3. **Input Validation**: DTOs with class-validator decorators for data validation
4. **Error Handling**: Proper error handling with NotFoundException for non-existent resources
5. **Filtering & Pagination**: Advanced filtering by type and name, with pagination support
6. **Sorting**: Ability to sort results by name in ascending or descending order
7. **Caching**: Cache interceptor applied to improve performance (REST API only)
8. **Rate Limiting (Throttling)**: Custom throttler guard implemented to work with both REST and GraphQL APIs
9. **Type Safety**: Full TypeScript support with proper types and interfaces

#### Code Structure

- **Service Layer** (`pokemon.service.ts`): Business logic and database operations using Prisma
- **REST Controller** (`pokemon.controller.ts`): REST API endpoints
- **GraphQL Resolver** (`pokemon.resolver.ts`): GraphQL queries and mutations
- **DTOs**: Data Transfer Objects for validation (REST and GraphQL inputs)
- **Entity**: Pokemon entity definition for GraphQL schema

#### Testing

The project includes test files for the Pokemon module:
- `pokemon.service.spec.ts`
- `pokemon.controller.spec.ts`
- `pokemon.resolver.spec.ts`

## Contact

**Tiago Mendes**  
Email: tetigo@gmail.com