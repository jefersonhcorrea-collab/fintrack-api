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
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guard';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import { Transacao } from '../entities/transacao.entity';
import { TransacaoService } from '../services/transacao.service';

@ApiTags('Transacao')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('/transacoes')
export class TransacaoController {
  constructor(private readonly transacaoService: TransacaoService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  findAll(@CurrentUser() user: any): Promise<Transacao[]> {
    return this.transacaoService.findAll(user.id);
  }

  @Get('/periodo')
  @HttpCode(HttpStatus.OK)
  findByPeriodo(
    @Query('inicio') inicio: string,
    @Query('fim') fim: string,
    @CurrentUser() user: any,
  ): Promise<Transacao[]> {
    return this.transacaoService.findByPeriodo(inicio, fim, user.id);
  }

  @Get('/tipo/:tipo')
  @HttpCode(HttpStatus.OK)
  findByTipo(
    @Param('tipo') tipo: string,
    @CurrentUser() user: any,
  ): Promise<Transacao[]> {
    return this.transacaoService.findByTipo(tipo, user.id);
  }

  @Get('/:id')
  @HttpCode(HttpStatus.OK)
  findById(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: any,
  ): Promise<Transacao> {
    return this.transacaoService.findById(id, user.id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(
    @Body() transacao: Transacao,
    @CurrentUser() user: any,
  ): Promise<Transacao> {
    return this.transacaoService.create(transacao, user.id);
  }

  @Put()
  @HttpCode(HttpStatus.OK)
  update(
    @Body() transacao: Transacao,
    @CurrentUser() user: any,
  ): Promise<Transacao> {
    return this.transacaoService.update(transacao, user.id);
  }

  @Delete('/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: any) {
    return this.transacaoService.delete(id, user.id);
  }
}
