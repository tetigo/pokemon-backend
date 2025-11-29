import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
  Query,
  UseInterceptors,
} from '@nestjs/common';
import { CacheInterceptor } from '@nestjs/cache-manager';
import { PokemonService } from './pokemon.service';
import { CreatePokemonDto } from './dto/create-pokemon.dto';
import { UpdatePokemonDto } from './dto/update-pokemon.dto';
import { FilterPokemonDto } from './dto/filter-pokemon.dto';

@Controller('pokemon')
@UseInterceptors(CacheInterceptor)
export class PokemonController {
  constructor(private readonly pokemonService: PokemonService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  createOnePokemon(@Body() createPokemonDto: CreatePokemonDto) {
    return this.pokemonService.createOnePokemon(createPokemonDto);
  }

  @Get()
  findManyPokemon(@Query() filterDto: FilterPokemonDto) {
    return this.pokemonService.findManyPokemon(filterDto);
  }

  @Get(':id')
  findOnePokemon(@Param('id', ParseIntPipe) id: number){
    return this.pokemonService.findOnePokemon(id);
  }

  @Put(':id')
  updateOnePokemon(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePokemonDto: UpdatePokemonDto,
  ) {
    return this.pokemonService.updateOnePokemon(id, updatePokemonDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  deleteOnePokemon(@Param('id', ParseIntPipe) id: number) {
    return this.pokemonService.deleteOnePokemon(id);
  }
}

