import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePokemonDto } from './dto/create-pokemon.dto';
import { UpdatePokemonDto } from './dto/update-pokemon.dto';
import { Pokemon } from './entities/pokemon.entity';

@Injectable()
export class PokemonService {
  constructor(private prisma: PrismaService) {}

  async createOnePokemon(createPokemonDto: CreatePokemonDto): Promise<Pokemon> {
    return this.prisma.pokemon.create({
      data: {
        name: createPokemonDto.name,
        type: createPokemonDto.type,
      },
    });
  }

  async findManyPokemon(filters?: {
    type?: string;
    name?: string;
    page?: number;
    limit?: number;
    sort?: 'asc' | 'desc';
  }): Promise<Pokemon[]> {
    const page = filters?.page || 1;
    const limit = filters?.limit || 10;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (filters?.type) {
      where.type = filters.type;
    }
    if (filters?.name) {
      where.name = {
        contains: filters.name,
      };
    }

    const orderBy: any = {};
    if (filters?.sort) {
      orderBy.name = filters.sort;
    } else {
      orderBy.created_at = 'desc';
    }

    return this.prisma.pokemon.findMany({
      where,
      skip,
      take: limit,
      orderBy,
    });
  }

  async findOnePokemon(id: number): Promise<Pokemon> {
    const pokemon = await this.prisma.pokemon.findUnique({
        where: { id },
    })

    if(!pokemon){
        throw new NotFoundException(`Pokemon with ID ${id} not found`);
    }

    return pokemon;
  }

  async updateOnePokemon(id: number, updatePokemonDto: UpdatePokemonDto): Promise<Pokemon> {
    // Verifica se o pokemon existe
    const pokemon = await this.prisma.pokemon.findUnique({
      where: { id },
    });

    if (!pokemon) {
      throw new NotFoundException(`Pokemon with ID ${id} not found`);
    }

    return this.prisma.pokemon.update({
      where: { id },
      data: {
        name: updatePokemonDto.name,
        type: updatePokemonDto.type,
      },
    });
  }

  async deleteOnePokemon(id: number): Promise<Pokemon> {
    // Verifica se o pokemon existe
    const pokemon = await this.prisma.pokemon.findUnique({
      where: { id },
    });

    if (!pokemon) {
      throw new NotFoundException(`Pokemon with ID ${id} not found`);
    }

    return this.prisma.pokemon.delete({
      where: { id },
    });
  }
}

