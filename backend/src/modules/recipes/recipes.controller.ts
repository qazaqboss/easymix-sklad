import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { RecipesService } from './recipes.service';
import { CreateRecipeDto } from './dto/create-recipe.dto';
import { CreateProductDto } from './dto/create-product.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('Recipes & Products')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('recipes')
export class RecipesController {
  constructor(private readonly recipesService: RecipesService) {}

  // --- Products ---

  @Get('products')
  @ApiOperation({ summary: 'Список продуктов (ГП)' })
  getProducts(@Query('search') search?: string, @Query('category') category?: string) {
    return this.recipesService.getProducts({ search, category });
  }

  @Post('products')
  @Roles(Role.ADMIN, Role.PRODUCTION_MANAGER)
  @ApiOperation({ summary: 'Создать продукт' })
  createProduct(@Body() dto: CreateProductDto) {
    return this.recipesService.createProduct(dto);
  }

  @Patch('products/:id')
  @Roles(Role.ADMIN, Role.PRODUCTION_MANAGER)
  @ApiOperation({ summary: 'Обновить продукт' })
  updateProduct(@Param('id') id: string, @Body() dto: Partial<CreateProductDto>) {
    return this.recipesService.updateProduct(id, dto);
  }

  // --- Recipes ---

  @Get()
  @ApiOperation({ summary: 'Список рецептур' })
  getRecipes(@Query('productId') productId?: string) {
    return this.recipesService.getRecipes(productId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Рецептура с себестоимостью' })
  getRecipe(@Param('id') id: string) {
    return this.recipesService.getRecipe(id);
  }

  @Post()
  @Roles(Role.ADMIN, Role.PRODUCTION_MANAGER)
  @ApiOperation({ summary: 'Создать рецептуру' })
  createRecipe(@Body() dto: CreateRecipeDto) {
    return this.recipesService.createRecipe(dto);
  }

  @Post(':id/activate')
  @Roles(Role.ADMIN, Role.PRODUCTION_MANAGER)
  @ApiOperation({ summary: 'Активировать версию рецептуры' })
  activateRecipe(@Param('id') id: string) {
    return this.recipesService.activateRecipe(id);
  }

  @Post(':id/copy')
  @Roles(Role.ADMIN, Role.PRODUCTION_MANAGER)
  @ApiOperation({ summary: 'Копировать рецептуру' })
  copyRecipe(@Param('id') id: string) {
    return this.recipesService.copyRecipe(id);
  }

  @Get(':id/availability')
  @ApiOperation({ summary: 'Проверить наличие сырья для производства' })
  checkAvailability(@Param('id') id: string, @Query('qty') qty: string) {
    return this.recipesService.checkMaterialAvailability(id, parseFloat(qty));
  }
}
