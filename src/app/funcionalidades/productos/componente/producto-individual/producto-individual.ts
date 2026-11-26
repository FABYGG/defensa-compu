import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Producto } from '../../models/producto';

@Component({
  selector: 'app-producto-individual',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './producto-individual.html',
  styleUrl: './producto-individual.css'
})
export class ProductoIndividual {

  @Input({ required: true }) producto!: Producto;

  @Output() seleccionar = new EventEmitter<Producto>();

}