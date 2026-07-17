import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsNotEmpty, IsNumber, Min } from 'class-validator';
import {
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Categoria } from '../../categoria/entities/categoria.entity';
import { Usuario } from '../../usuario/entities/usuario.entity';

@Entity({ name: 'tb_transacoes' })
export class Transacao {
  @ApiProperty()
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty()
  @IsNotEmpty()
  @Column({ length: 100, nullable: false })
  titulo: string;

  @ApiProperty()
  @IsNotEmpty()
  @Column({ length: 1000, nullable: false })
  descricao: string;

  @ApiProperty()
  @IsNumber()
  @Min(0.01)
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: false })
  valor: number;

  @ApiProperty({ enum: ['RECEITA', 'DESPESA'] })
  @IsIn(['RECEITA', 'DESPESA'])
  @IsNotEmpty()
  @Column({ length: 20, nullable: false })
  tipo: string;

  @ApiProperty()
  @UpdateDateColumn()
  data: Date;

  @ApiProperty()
  @ManyToOne(() => Categoria, (categoria) => categoria.transacao, {
    onDelete: 'CASCADE',
  })
  categoria: Categoria;

  @ApiProperty()
  @Column({ nullable: true })
  usuarioId: number;

  @ApiProperty()
  @ManyToOne(() => Usuario, (usuario) => usuario.transacao, {
    onDelete: 'CASCADE',
  })
  usuario: Usuario;
}
