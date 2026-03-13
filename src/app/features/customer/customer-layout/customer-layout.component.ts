import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-customer-layout',
  templateUrl: './customer-layout.component.html',
  styleUrls: ['./customer-layout.component.css'],
  standalone: true,
  imports: [CommonModule, RouterModule]
})
export class CustomerLayoutComponent implements OnInit {
  ngOnInit(): void {
    console.log('[CUSTOMER LAYOUT] Component initialized - navigation sidebar loaded');
  }
}
