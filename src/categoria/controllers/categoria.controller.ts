import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guard';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import { Categoria } from '../entities/categoria.entity';
import { CategoriaService } from '../services/categoria.service';

@ApiTags('Categoria')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('/categorias')
export class CategoriaController {
  constructor(private readonly categoriaService: CategoriaService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  findAll(@CurrentUser() user: any): Promise<Categoria[]> {
    return this.categoriaService.findAll(user.id);
  }

  @Get('/nome/:nome')
  @HttpCode(HttpStatus.OK)
  findByNome(
    @Param('nome') nome: string,
    @CurrentUser() user: any,
  ): Promise<Categoria[]> {
    return this.categoriaService.findByNome(nome, user.id);
  }

  @Get('/tipo/:tipo')
  @HttpCode(HttpStatus.OK)
  findByTipo(
    @Param('tipo') tipo: string,
    @CurrentUser() user: any,
  ): Promise<Categoria[]> {
    return this.categoriaService.findByTipo(tipo, user.id);
  }

  @Get('/:id')
  @HttpCode(HttpStatus.OK)
  findById(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: any,
  ): Promise<Categoria> {
    return this.categoriaService.findById(id, user.id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(
    @Body() categoria: Categoria,
    @CurrentUser() user: any,
  ): Promise<Categoria> {
    return this.categoriaService.create(categoria, user.id);
  }

  @Put()
  @HttpCode(HttpStatus.OK)
  update(
    @Body() categoria: Categoria,
    @CurrentUser() user: any,
  ): Promise<Categoria> {
    return this.categoriaService.update(categoria, user.id);
  }

  @Delete('/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: any) {
    return this.categoriaService.delete(id, user.id);
  }
}
