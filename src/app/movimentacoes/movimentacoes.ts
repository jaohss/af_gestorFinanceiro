import { Component, OnInit, inject } from '@angular/core';
import { MovimentacoesService, Movimentacao } from '../movimentacoes-service';
import { FormsModule} from '@angular/forms';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-movimentacoes',
  imports: [FormsModule, DatePipe],
  templateUrl: './movimentacoes.html',
  styleUrl: './movimentacoes.css',
})
export class Movimentacoes {

  private api = inject(MovimentacoesService);
  
    movimentacoes: Movimentacao[] = [];
    carregando = false;
    salvando = false;
    erro = '';
  
    //bindings do form
    tipo: 'entrada' | 'saida' = 'entrada';
    categoria = '';
    descricao = '';
    valor: number | null = null;
    date = ''; 
  
    ngOnInit() {this.carregar();}
  
    carregar(){
      this.carregando = true;
      this.api.listar().subscribe({
        next: xs => { this.movimentacoes = xs; this.carregando = false;},
        error: e => {this.erro = e.message ?? 'Falha ao carregar';
          this.carregando = false;}
      });
    }
  
    criar(){
      console.log("CLICOU NO SALVAR");
      if(!this.categoria || !this.descricao || !this.valor || !this.date)return;

      const movim:Movimentacao = {
        tipo:this.tipo,
        categoria:this.categoria,
        descricao:this.descricao,
        valor: Number(this.valor),
        date: this.date
      };
  
      this.salvando = true;
      this.api.criar(movim).subscribe({
        next:_=> {
          this.categoria = ''; this.descricao = ''; this.valor = null; this.date = '';
          this.salvando = false; this.carregar();
        },
        error: e => {this.erro = e.message ?? 'Falha ao carregar'; this.salvando = false}
      });
      console.log('DEBUG FORM:', {
        categoria: this.categoria,
        descricao: this.descricao,
        valor: this.valor,
        date: this.date
      });
    }

    excluir(id?: string){
      if(!id) return;
      this.api.excluir(id).subscribe({
        next: _=> this.carregar(),
        error: e => this.erro = e.message ?? 'Falha ao excluir'
      });
    }

    saldoTotal(){
      return this.movimentacoes.reduce((acc, a) =>
        a.tipo === 'entrada' ? acc + a.valor : acc - a.valor
        , 0);
    }

}
