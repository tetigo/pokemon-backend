import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { PokemonService } from './pokemon.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePokemonDto } from './dto/create-pokemon.dto';
import { UpdatePokemonDto } from './dto/update-pokemon.dto';

describe('PokemonService', () => {
  let service: PokemonService;
  let prismaService: PrismaService;

  const mockPokemon = {
    id: 1,
    name: 'Pikachu',
    type: 'Electric',
    created_at: new Date('2024-01-01T00:00:00.000Z'),
  };

  const mockPrismaService = {
    pokemon: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PokemonService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<PokemonService>(PokemonService);
    prismaService = module.get<PrismaService>(PrismaService);

    // Reset mocks before each test
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createOnePokemon', () => {
    it('should create a pokemon successfully', async () => {
      const createDto: CreatePokemonDto = {
        name: 'Pikachu',
        type: 'Electric',
      };

      mockPrismaService.pokemon.create.mockResolvedValue(mockPokemon);

      const result = await service.createOnePokemon(createDto);

      expect(result).toEqual(mockPokemon);
      expect(mockPrismaService.pokemon.create).toHaveBeenCalledWith({
        data: {
          name: createDto.name,
          type: createDto.type,
        },
      });
    });
  });

  describe('findManyPokemon', () => {
    it('should return an array of pokemons without filters', async () => {
      const mockPokemons = [mockPokemon, { ...mockPokemon, id: 2, name: 'Charizard' }];

      mockPrismaService.pokemon.findMany.mockResolvedValue(mockPokemons);

      const result = await service.findManyPokemon();

      expect(result).toEqual(mockPokemons);
      expect(mockPrismaService.pokemon.findMany).toHaveBeenCalledWith({
        where: {},
        skip: 0,
        take: 10,
        orderBy: {
          created_at: 'desc',
        },
      });
    });

    it('should return an empty array when no pokemons exist', async () => {
      mockPrismaService.pokemon.findMany.mockResolvedValue([]);

      const result = await service.findManyPokemon();

      expect(result).toEqual([]);
      expect(mockPrismaService.pokemon.findMany).toHaveBeenCalledWith({
        where: {},
        skip: 0,
        take: 10,
        orderBy: {
          created_at: 'desc',
        },
      });
    });

    it('should filter by type', async () => {
      const mockPokemons = [mockPokemon];
      const filters = { type: 'Electric' };

      mockPrismaService.pokemon.findMany.mockResolvedValue(mockPokemons);

      const result = await service.findManyPokemon(filters);

      expect(result).toEqual(mockPokemons);
      expect(mockPrismaService.pokemon.findMany).toHaveBeenCalledWith({
        where: {
          type: 'Electric',
        },
        skip: 0,
        take: 10,
        orderBy: {
          created_at: 'desc',
        },
      });
    });

    it('should filter by partial name', async () => {
      const mockPokemons = [mockPokemon];
      const filters = { name: 'Pika' };

      mockPrismaService.pokemon.findMany.mockResolvedValue(mockPokemons);

      const result = await service.findManyPokemon(filters);

      expect(result).toEqual(mockPokemons);
      expect(mockPrismaService.pokemon.findMany).toHaveBeenCalledWith({
        where: {
          name: {
            contains: 'Pika',
          },
        },
        skip: 0,
        take: 10,
        orderBy: {
          created_at: 'desc',
        },
      });
    });

    it('should apply pagination', async () => {
      const mockPokemons = [mockPokemon];
      const filters = { page: 2, limit: 5 };

      mockPrismaService.pokemon.findMany.mockResolvedValue(mockPokemons);

      const result = await service.findManyPokemon(filters);

      expect(result).toEqual(mockPokemons);
      expect(mockPrismaService.pokemon.findMany).toHaveBeenCalledWith({
        where: {},
        skip: 5,
        take: 5,
        orderBy: {
          created_at: 'desc',
        },
      });
    });

    it('should sort by name ascending', async () => {
      const mockPokemons = [mockPokemon];
      const filters = { sort: 'asc' as const };

      mockPrismaService.pokemon.findMany.mockResolvedValue(mockPokemons);

      const result = await service.findManyPokemon(filters);

      expect(result).toEqual(mockPokemons);
      expect(mockPrismaService.pokemon.findMany).toHaveBeenCalledWith({
        where: {},
        skip: 0,
        take: 10,
        orderBy: {
          name: 'asc',
        },
      });
    });

    it('should sort by name descending', async () => {
      const mockPokemons = [mockPokemon];
      const filters = { sort: 'desc' as const };

      mockPrismaService.pokemon.findMany.mockResolvedValue(mockPokemons);

      const result = await service.findManyPokemon(filters);

      expect(result).toEqual(mockPokemons);
      expect(mockPrismaService.pokemon.findMany).toHaveBeenCalledWith({
        where: {},
        skip: 0,
        take: 10,
        orderBy: {
          name: 'desc',
        },
      });
    });

    it('should apply all filters together', async () => {
      const mockPokemons = [mockPokemon];
      const filters = {
        type: 'Electric',
        name: 'Pika',
        page: 1,
        limit: 20,
        sort: 'asc' as const,
      };

      mockPrismaService.pokemon.findMany.mockResolvedValue(mockPokemons);

      const result = await service.findManyPokemon(filters);

      expect(result).toEqual(mockPokemons);
      expect(mockPrismaService.pokemon.findMany).toHaveBeenCalledWith({
        where: {
          type: 'Electric',
          name: {
            contains: 'Pika',
          },
        },
        skip: 0,
        take: 20,
        orderBy: {
          name: 'asc',
        },
      });
    });
  });

  describe('findOnePokemon', () => {
    it('should return a pokemon by id', async () => {
      mockPrismaService.pokemon.findUnique.mockResolvedValue(mockPokemon);

      const result = await service.findOnePokemon(1);

      expect(result).toEqual(mockPokemon);
      expect(mockPrismaService.pokemon.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
      });
    });

    it('should throw NotFoundException when pokemon does not exist', async () => {
      mockPrismaService.pokemon.findUnique.mockResolvedValue(null);

      await expect(service.findOnePokemon(999)).rejects.toThrow(NotFoundException);
      await expect(service.findOnePokemon(999)).rejects.toThrow(
        'Pokemon with ID 999 not found',
      );
    });
  });

  describe('updateOnePokemon', () => {
    it('should update a pokemon successfully', async () => {
      const updateDto: UpdatePokemonDto = {
        name: 'Raichu',
        type: 'Electric',
      };

      const updatedPokemon = { ...mockPokemon, ...updateDto };

      mockPrismaService.pokemon.findUnique.mockResolvedValue(mockPokemon);
      mockPrismaService.pokemon.update.mockResolvedValue(updatedPokemon);

      const result = await service.updateOnePokemon(1, updateDto);

      expect(result).toEqual(updatedPokemon);
      expect(mockPrismaService.pokemon.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
      });
      expect(mockPrismaService.pokemon.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: updateDto,
      });
    });

    it('should throw NotFoundException when pokemon does not exist', async () => {
      const updateDto: UpdatePokemonDto = {
        name: 'Raichu',
      };

      mockPrismaService.pokemon.findUnique.mockResolvedValue(null);

      await expect(service.updateOnePokemon(999, updateDto)).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.updateOnePokemon(999, updateDto)).rejects.toThrow(
        'Pokemon with ID 999 not found',
      );
      expect(mockPrismaService.pokemon.update).not.toHaveBeenCalled();
    });

    it('should update only provided fields', async () => {
      const updateDto: UpdatePokemonDto = {
        name: 'Raichu',
      };

      const updatedPokemon = { ...mockPokemon, name: 'Raichu' };

      mockPrismaService.pokemon.findUnique.mockResolvedValue(mockPokemon);
      mockPrismaService.pokemon.update.mockResolvedValue(updatedPokemon);

      const result = await service.updateOnePokemon(1, updateDto);

      expect(result.name).toBe('Raichu');
      expect(result.type).toBe(mockPokemon.type);
    });
  });

  describe('deleteOnePokemon', () => {
    it('should delete a pokemon successfully', async () => {
      mockPrismaService.pokemon.findUnique.mockResolvedValue(mockPokemon);
      mockPrismaService.pokemon.delete.mockResolvedValue(mockPokemon);

      const result = await service.deleteOnePokemon(1);

      expect(result).toEqual(mockPokemon);
      expect(mockPrismaService.pokemon.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
      });
      expect(mockPrismaService.pokemon.delete).toHaveBeenCalledWith({
        where: { id: 1 },
      });
    });

    it('should throw NotFoundException when pokemon does not exist', async () => {
      mockPrismaService.pokemon.findUnique.mockResolvedValue(null);

      await expect(service.deleteOnePokemon(999)).rejects.toThrow(NotFoundException);
      await expect(service.deleteOnePokemon(999)).rejects.toThrow(
        'Pokemon with ID 999 not found',
      );
      expect(mockPrismaService.pokemon.delete).not.toHaveBeenCalled();
    });
  });
});

