import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsNotEmpty } from 'class-validator';
import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Transacao } from '../../transacao/entities/transacao.entity';
import { Usuario } from '../../usuario/entities/usuario.entity';

@Entity({ name: 'tb_categorias' })
export class Categoria {
  @ApiProperty()
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty()
  @IsNotEmpty()
  @Column({ length: 255, nullable: false })
  nome: string;

  @ApiProperty()
  @IsNotEmpty()
  @Column({ length: 1000, nullable: false })
  descricao: string;

  @ApiProperty({ enum: ['RECEITA', 'DESPESA'] })
  @IsIn(['RECEITA', 'DESPESA'])
  @IsNotEmpty()
  @Column({ length: 20, nullable: false })
  tipo: string;

  @ApiProperty()
  @Column({ nullable: true })
  usuarioId: number;

  @ApiProperty()
  @ManyToOne(() => Usuario, (usuario) => usuario.categoria, {
    onDelete: 'CASCADE',
  })
  usuario: Usuario;

  @ApiProperty()
  @OneToMany(() => Transacao, (transacao) => transacao.categoria)
  transacao: Transacao[];
}
