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
    filtro: string = '';
    edicao: string | null = null;

  
    ngOnInit() {this.carregar();}
  
    carregar(){
      this.carregando = true;
      this.api.listar().subscribe({
        next: xs => { this.movimentacoes = xs; this.carregando = false;},
        error: e => {this.erro = e.message ?? 'Falha ao carregar';
          this.carregando = false;}
      });
    }
  
    criar() {
      console.log("CLICOU NO SALVAR");

      if (!this.categoria || !this.descricao || !this.valor || !this.date) return;

      const movim: Movimentacao = {
        tipo: this.tipo,
        categoria: this.categoria,
        descricao: this.descricao,
        valor: Number(this.valor),
        date: this.date
      };

      this.salvando = true;

      // 🔥 SE ESTIVER EDITANDO → ATUALIZAR
      if (this.edicao) {
        this.api.atualizar(this.edicao, movim).subscribe({
          next: _ => {
            this.limparFormulario();
            this.carregar();
            this.salvando = false;
          },
          error: e => {
            this.erro = e.message ?? 'Falha ao atualizar';
            this.salvando = false;
          }
        });
        return;
      }

      // 🟢 SENÃO → CRIAR
      this.api.criar(movim).subscribe({
        next: _ => {
          this.limparFormulario();
          this.salvando = false;
          this.carregar();
        },
        error: e => {
          this.erro = e.message ?? 'Falha ao criar';
          this.salvando = false
        }
      });
    }

    excluir(id?: string){
      if(!id) return;
      this.api.excluir(id).subscribe({
        next: _=> this.carregar(),
        error: e => this.erro = e.message ?? 'Falha ao excluir'
      });
    }

    editar(m: Movimentacao) {
      console.log("Objeto antes de editar:", m);
      this.edicao = m._id ?? null;

      this.tipo = m.tipo;
      this.categoria = m.categoria;
      this.descricao = m.descricao;
      this.valor = m.valor;
      this.date = m.date.split('T')[0];
    }


    get filtraCategoria(): Movimentacao[] {
      if (!this.filtro.trim()) {
        return this.movimentacoes;
      }

      return this.movimentacoes.filter(m =>
        m.categoria.toLowerCase().includes(this.filtro.toLowerCase())
      );
    }

    saldoTotal(){
      return this.movimentacoes.reduce((acc, a) =>
        a.tipo === 'entrada' ? acc + a.valor : acc - a.valor
        , 0);
    }
    limparFormulario() {
      this.tipo = 'entrada';
      this.categoria = '';
      this.descricao = '';
      this.valor = null;
      this.date = '';
      this.edicao = null; // <- muito importante
    }

}
