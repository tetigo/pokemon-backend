import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { PokemonService } from './pokemon.service';
import { Pokemon } from './entities/pokemon.entity';
import { CreatePokemonInput } from './dto/create-pokemon.input';
import { UpdatePokemonInput } from './dto/update-pokemon.input';
import { FilterPokemonInput } from './dto/filter-pokemon.input';

@Resolver(() => Pokemon)
export class PokemonResolver {
  constructor(private readonly pokemonService: PokemonService) {}

  @Mutation(() => Pokemon)
  createOnePokemon(@Args('createPokemonInput') createPokemonInput: CreatePokemonInput) {
    return this.pokemonService.createOnePokemon(createPokemonInput);
  }

  @Query(() => [Pokemon], { name: 'findManyPokemon' })
  findManyPokemon(@Args('filters', { nullable: true, type: () => FilterPokemonInput }) filters?: FilterPokemonInput) {
    return this.pokemonService.findManyPokemon(filters);
  }

  @Query(() => Pokemon, { name: 'findOnePokemon'})
  findOnePokemon(@Args('id', { type: () => Int }) id: number){
    return this.pokemonService.findOnePokemon(id);
  }

  @Mutation(() => Pokemon)
  updateOnePokemon(
    @Args('id', { type: () => Int }) id: number,
    @Args('updatePokemonInput') updatePokemonInput: UpdatePokemonInput,
  ) {
    return this.pokemonService.updateOnePokemon(id, updatePokemonInput);
  }

  @Mutation(() => Pokemon)
  deleteOnePokemon(@Args('id', { type: () => Int }) id: number) {
    return this.pokemonService.deleteOnePokemon(id);
  }
}

