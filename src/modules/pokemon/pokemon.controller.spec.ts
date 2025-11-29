import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { CacheModule } from '@nestjs/cache-manager';
import { PokemonController } from './pokemon.controller';
import { PokemonService } from './pokemon.service';
import { CreatePokemonDto } from './dto/create-pokemon.dto';
import { UpdatePokemonDto } from './dto/update-pokemon.dto';

describe('PokemonController', () => {
  let controller: PokemonController;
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
      controllers: [PokemonController],
      providers: [
        {
          provide: PokemonService,
          useValue: mockPokemonService,
        },
      ],
    }).compile();

    controller = module.get<PokemonController>(PokemonController);
    service = module.get<PokemonService>(PokemonService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createOnePokemon', () => {
    it('should create a pokemon', async () => {
      const createDto: CreatePokemonDto = {
        name: 'Pikachu',
        type: 'Electric',
      };

      mockPokemonService.createOnePokemon.mockResolvedValue(mockPokemon);

      const result = await controller.createOnePokemon(createDto);

      expect(result).toEqual(mockPokemon);
      expect(mockPokemonService.createOnePokemon).toHaveBeenCalledWith(createDto);
      expect(mockPokemonService.createOnePokemon).toHaveBeenCalledTimes(1);
    });
  });

  describe('findManyPokemon', () => {
    it('should return an array of pokemons without filters', async () => {
      const mockPokemons = [mockPokemon, { ...mockPokemon, id: 2, name: 'Charizard' }];

      mockPokemonService.findManyPokemon.mockResolvedValue(mockPokemons);

      const result = await controller.findManyPokemon({});

      expect(result).toEqual(mockPokemons);
      expect(mockPokemonService.findManyPokemon).toHaveBeenCalledWith({});
      expect(mockPokemonService.findManyPokemon).toHaveBeenCalledTimes(1);
    });

    it('should return an empty array when no pokemons exist', async () => {
      mockPokemonService.findManyPokemon.mockResolvedValue([]);

      const result = await controller.findManyPokemon({});

      expect(result).toEqual([]);
      expect(mockPokemonService.findManyPokemon).toHaveBeenCalledWith({});
    });

    it('should pass filters to service', async () => {
      const mockPokemons = [mockPokemon];
      const filters = { type: 'Electric', page: 1, limit: 10, sort: 'asc' as const };

      mockPokemonService.findManyPokemon.mockResolvedValue(mockPokemons);

      const result = await controller.findManyPokemon(filters);

      expect(result).toEqual(mockPokemons);
      expect(mockPokemonService.findManyPokemon).toHaveBeenCalledWith(filters);
      expect(mockPokemonService.findManyPokemon).toHaveBeenCalledTimes(1);
    });
  });

  describe('findOnePokemon', () => {
    it('should return a pokemon by id', async () => {
      mockPokemonService.findOnePokemon.mockResolvedValue(mockPokemon);

      const result = await controller.findOnePokemon(1);

      expect(result).toEqual(mockPokemon);
      expect(mockPokemonService.findOnePokemon).toHaveBeenCalledWith(1);
      expect(mockPokemonService.findOnePokemon).toHaveBeenCalledTimes(1);
    });

    it('should throw NotFoundException when pokemon does not exist', async () => {
      mockPokemonService.findOnePokemon.mockRejectedValue(
        new NotFoundException('Pokemon with ID 999 not found'),
      );

      await expect(controller.findOnePokemon(999)).rejects.toThrow(NotFoundException);
      expect(mockPokemonService.findOnePokemon).toHaveBeenCalledWith(999);
    });
  });

  describe('updateOnePokemon', () => {
    it('should update a pokemon', async () => {
      const updateDto: UpdatePokemonDto = {
        name: 'Raichu',
        type: 'Electric',
      };

      const updatedPokemon = { ...mockPokemon, ...updateDto };

      mockPokemonService.updateOnePokemon.mockResolvedValue(updatedPokemon);

      const result = await controller.updateOnePokemon(1, updateDto);

      expect(result).toEqual(updatedPokemon);
      expect(mockPokemonService.updateOnePokemon).toHaveBeenCalledWith(1, updateDto);
      expect(mockPokemonService.updateOnePokemon).toHaveBeenCalledTimes(1);
    });

    it('should throw NotFoundException when pokemon does not exist', async () => {
      const updateDto: UpdatePokemonDto = {
        name: 'Raichu',
      };

      mockPokemonService.updateOnePokemon.mockRejectedValue(
        new NotFoundException('Pokemon with ID 999 not found'),
      );

      await expect(controller.updateOnePokemon(999, updateDto)).rejects.toThrow(
        NotFoundException,
      );
      expect(mockPokemonService.updateOnePokemon).toHaveBeenCalledWith(999, updateDto);
    });
  });

  describe('deleteOnePokemon', () => {
    it('should delete a pokemon', async () => {
      mockPokemonService.deleteOnePokemon.mockResolvedValue(mockPokemon);

      const result = await controller.deleteOnePokemon(1);

      expect(result).toEqual(mockPokemon);
      expect(mockPokemonService.deleteOnePokemon).toHaveBeenCalledWith(1);
      expect(mockPokemonService.deleteOnePokemon).toHaveBeenCalledTimes(1);
    });

    it('should throw NotFoundException when pokemon does not exist', async () => {
      mockPokemonService.deleteOnePokemon.mockRejectedValue(
        new NotFoundException('Pokemon with ID 999 not found'),
      );

      await expect(controller.deleteOnePokemon(999)).rejects.toThrow(NotFoundException);
      expect(mockPokemonService.deleteOnePokemon).toHaveBeenCalledWith(999);
    });
  });
});

