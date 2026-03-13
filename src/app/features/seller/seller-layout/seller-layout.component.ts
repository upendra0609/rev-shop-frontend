import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-seller-layout',
  templateUrl: './seller-layout.component.html',
  styleUrls: ['./seller-layout.component.css'],
  standalone: true,
  imports: [CommonModule, RouterModule]
})
export class SellerLayoutComponent implements OnInit {
  ngOnInit(): void {
    console.log('[SELLER LAYOUT] Component initialized - navigation sidebar loaded');
  }
}
