import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Movimentacoes } from './movimentacoes/movimentacoes';

export interface Movimentacao {
  _id?: string;
  tipo: 'entrada' | 'saida';
  categoria:string;
  descricao:string;
  valor:number;
  date: string;
}

@Injectable({
  providedIn: 'root',
})
export class MovimentacoesService {
  private http = inject(HttpClient);
    private base = `http://localhost:3000/movimentacoes`;
  
    listar(): Observable<Movimentacao[]> {
      return this.http.get<Movimentacao[]>(this.base);
    }
  
    buscarPorId(id:string): Observable<Movimentacao> {
      return this.http.get<Movimentacao>(`${this.base}/${id}`);
    }
  
    criar(movimentacoes: Movimentacao): Observable<Movimentacao>{
      console.log(movimentacoes);
      return this.http.post<Movimentacao>(this.base, movimentacoes);
    }
  
    atualizar(id: string, movimentacoes: Partial<Movimentacao>): Observable<Movimentacao>{
      return this.http.patch<Movimentacao>(`${this.base}/${id}`, movimentacoes);
    }

    editar(movimentacoes:Movimentacoes){
      return this.http.put<Movimentacao>(this.base, movimentacoes);
    }
  
    excluir(id: string){
      return this.http.delete(`${this.base}/${id}`)
    }
  
}
