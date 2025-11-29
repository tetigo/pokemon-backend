import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { CacheModule } from '@nestjs/cache-manager';
import { PokemonResolver } from './pokemon.resolver';
import { PokemonService } from './pokemon.service';
import { CreatePokemonInput } from './dto/create-pokemon.input';
import { UpdatePokemonInput } from './dto/update-pokemon.input';

describe('PokemonResolver', () => {
  let resolver: PokemonResolver;
  let service: PokemonService;

  const mockPokemon = {
    id: 1,
    name: 'Pikachu',
    type: 'Electric',
    created_at: new Date('2024-01-01T00:00:00.000Z'),
  };

  const mockPokemonService = {
    createOnePokemon: jest.fn(),
    findManyPokemon: jest.fn(),
    findOnePokemon: jest.fn(),
    updateOnePokemon: jest.fn(),
    deleteOnePokemon: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        CacheModule.register({
          ttl: 30000,
          max: 100,
        }),
      ],
      providers: [
        PokemonResolver,
        {
          provide: PokemonService,
          useValue: mockPokemonService,
        },
      ],
    }).compile();

    resolver = module.get<PokemonResolver>(PokemonResolver);
    service = module.get<PokemonService>(PokemonService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(resolver).toBeDefined();
  });

  describe('createOnePokemon', () => {
    it('should create a pokemon', async () => {
      const createInput: CreatePokemonInput = {
        name: 'Pikachu',
        type: 'Electric',
      };

      mockPokemonService.createOnePokemon.mockResolvedValue(mockPokemon);

      const result = await resolver.createOnePokemon(createInput);

      expect(result).toEqual(mockPokemon);
      expect(mockPokemonService.createOnePokemon).toHaveBeenCalledWith(createInput);
      expect(mockPokemonService.createOnePokemon).toHaveBeenCalledTimes(1);
    });
  });

  describe('findManyPokemon', () => {
    it('should return an array of pokemons without filters', async () => {
      const mockPokemons = [mockPokemon, { ...mockPokemon, id: 2, name: 'Charizard' }];

      mockPokemonService.findManyPokemon.mockResolvedValue(mockPokemons);

      const result = await resolver.findManyPokemon(undefined);

      expect(result).toEqual(mockPokemons);
      expect(mockPokemonService.findManyPokemon).toHaveBeenCalledWith(undefined);
      expect(mockPokemonService.findManyPokemon).toHaveBeenCalledTimes(1);
    });

    it('should return an empty array when no pokemons exist', async () => {
      mockPokemonService.findManyPokemon.mockResolvedValue([]);

      const result = await resolver.findManyPokemon(undefined);

      expect(result).toEqual([]);
      expect(mockPokemonService.findManyPokemon).toHaveBeenCalledWith(undefined);
    });

    it('should pass filters to service', async () => {
      const mockPokemons = [mockPokemon];
      const filters = { type: 'Electric', page: 1, limit: 10, sort: 'asc' as const };

      mockPokemonService.findManyPokemon.mockResolvedValue(mockPokemons);

      const result = await resolver.findManyPokemon(filters);

      expect(result).toEqual(mockPokemons);
      expect(mockPokemonService.findManyPokemon).toHaveBeenCalledWith(filters);
      expect(mockPokemonService.findManyPokemon).toHaveBeenCalledTimes(1);
    });
  });

  describe('findOnePokemon', () => {
    it('should return a pokemon by id', async () => {
      mockPokemonService.findOnePokemon.mockResolvedValue(mockPokemon);

      const result = await resolver.findOnePokemon(1);

      expect(result).toEqual(mockPokemon);
      expect(mockPokemonService.findOnePokemon).toHaveBeenCalledWith(1);
      expect(mockPokemonService.findOnePokemon).toHaveBeenCalledTimes(1);
    });

    it('should throw NotFoundException when pokemon does not exist', async () => {
      mockPokemonService.findOnePokemon.mockRejectedValue(
        new NotFoundException('Pokemon with ID 999 not found'),
      );

      await expect(resolver.findOnePokemon(999)).rejects.toThrow(NotFoundException);
      expect(mockPokemonService.findOnePokemon).toHaveBeenCalledWith(999);
    });
  });

  describe('updateOnePokemon', () => {
    it('should update a pokemon', async () => {
      const updateInput: UpdatePokemonInput = {
        name: 'Raichu',
        type: 'Electric',
      };

      const updatedPokemon = { ...mockPokemon, ...updateInput };

      mockPokemonService.updateOnePokemon.mockResolvedValue(updatedPokemon);

      const result = await resolver.updateOnePokemon(1, updateInput);

      expect(result).toEqual(updatedPokemon);
      expect(mockPokemonService.updateOnePokemon).toHaveBeenCalledWith(1, updateInput);
      expect(mockPokemonService.updateOnePokemon).toHaveBeenCalledTimes(1);
    });

    it('should throw NotFoundException when pokemon does not exist', async () => {
      const updateInput: UpdatePokemonInput = {
        name: 'Raichu',
      };

      mockPokemonService.updateOnePokemon.mockRejectedValue(
        new NotFoundException('Pokemon with ID 999 not found'),
      );

      await expect(resolver.updateOnePokemon(999, updateInput)).rejects.toThrow(
        NotFoundException,
      );
      expect(mockPokemonService.updateOnePokemon).toHaveBeenCalledWith(999, updateInput);
    });

    it('should update only provided fields', async () => {
      const updateInput: UpdatePokemonInput = {
        name: 'Raichu',
      };

      const updatedPokemon = { ...mockPokemon, name: 'Raichu' };

      mockPokemonService.updateOnePokemon.mockResolvedValue(updatedPokemon);

      const result = await resolver.updateOnePokemon(1, updateInput);

      expect(result.name).toBe('Raichu');
      expect(result.type).toBe(mockPokemon.type);
    });
  });

  describe('deleteOnePokemon', () => {
    it('should delete a pokemon', async () => {
      mockPokemonService.deleteOnePokemon.mockResolvedValue(mockPokemon);

      const result = await resolver.deleteOnePokemon(1);

      expect(result).toEqual(mockPokemon);
      expect(mockPokemonService.deleteOnePokemon).toHaveBeenCalledWith(1);
      expect(mockPokemonService.deleteOnePokemon).toHaveBeenCalledTimes(1);
    });

    it('should throw NotFoundException when pokemon does not exist', async () => {
      mockPokemonService.deleteOnePokemon.mockRejectedValue(
        new NotFoundException('Pokemon with ID 999 not found'),
      );

      await expect(resolver.deleteOnePokemon(999)).rejects.toThrow(NotFoundException);
      expect(mockPokemonService.deleteOnePokemon).toHaveBeenCalledWith(999);
    });
  });
});

