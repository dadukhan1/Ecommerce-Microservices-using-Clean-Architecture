import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Navbar } from './core/navbar/navbar';
import { Header } from './core/header/header';
import { BasketService } from './basket/basket-state';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Navbar, Header],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit {
  protected readonly basketService = inject(BasketService);

  ngOnInit(): void {
    const user = localStorage.getItem('basket_username') || 'guest';
    this.basketService.getBasket(user);
  }
}
