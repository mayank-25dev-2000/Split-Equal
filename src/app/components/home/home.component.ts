import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { ToastController } from '@ionic/angular/standalone';
interface PersonSummary { 
  name:string;
  balance:number;
}
interface Summary {
  totalExpense?: number;
  totalPeople?: number;
  perHead?: number;
  PersonSummary?: PersonSummary[];
}

@Component({
  selector: 'app-home',
  imports: [IonicModule, CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
})
export class HomeComponent implements OnInit {
  private fb = inject(FormBuilder)
  private toastController = inject(ToastController)

  public records: any[] = [];

  filteredRecords: any[] = [];
  public users: string[] = []
  public isOpenRecord = false;
  public isOpenNewUser = false;
  private debounce: any;
  public recordForm: FormGroup = this.fb.group({
    name: ['', Validators.required],
    paid: ['', [Validators.required, Validators.min(1)]],
    purpose: ['', [Validators.required, Validators.min(1)]]
  })
  public userForm: FormGroup = this.fb.group({
    name: ['', Validators.required],

  });

  ngOnInit(): void {
    this.records = this.generateDummyRecords(100);
    this.filteredRecords = [...this.records]
    this.getfilterUser();
  }

  generateDummyRecords(count: number = 20) {
    const users = ['Mayank', 'Rohit', 'Anjali', 'Pooja', 'Amit'];
    const purposes = ['Hotel', 'Food', 'Cab', 'Snacks', 'Shopping', 'Fuel', 'Tickets', 'Parking'];
    return Array.from({ length: count }, () => ({
      name: users[Math.floor(Math.random() * users.length)],
      paid: Math.floor(Math.random() * 900) + 100, // 100 - 1000
      purpose: purposes[Math.floor(Math.random() * purposes.length)]
    }));
  }


  getfilterUser() {
    this.users = [
      ...new Set(this.filteredRecords.map(r => r?.name))
    ];
  }

  openModal(type: string) {
    if (type === 'record_modal') {
      this.isOpenRecord = true;
    }
    if (type === 'new_user_modal') {
      this.isOpenNewUser = true;
    }
  }

  closeModal() {
    this.isOpenRecord = false;
    this.isOpenNewUser = false;
  }
  onSearch(value: string) {
    if (this.debounce) clearTimeout(this.debounce)
    this.debounce = setTimeout(() => {
      const search = value.toLowerCase().trim();
      this.filteredRecords = this.records.filter(record =>
        record.name.toLowerCase().includes(search) ||
        record.purpose.toLowerCase().includes(search)
      );
    }, 500);
  }
  public removefilter(user: string) {
    user = user.toLowerCase().trim();
    this.filteredRecords = this.filteredRecords.filter(record =>
      record.name.toLowerCase() !== user);
    this.getfilterUser()
  }
  submitRecord() {
    if (this.recordForm.invalid) {
      this.recordForm.markAllAsTouched()
      return;
    }
    let payload = this.recordForm.getRawValue();


    this.recordForm.reset()
    this.closeModal()

  }
  submitUser() {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched()
      return;
    }
    const name = this.userForm.getRawValue()?.name;
    console.log(name);
    const trimmedName = name.trim();
    const isDuplicate = this.users.some(
      user => user.toLowerCase() === trimmedName.toLowerCase()
    );
    if (isDuplicate) {
      this.presentToast('User already exists ⚠️')
      return;
    }

    this.users.push(trimmedName);
    this.userForm.reset()
    this.closeModal()
  }

  async presentToast(message: string, position?: 'top' | 'middle' | 'bottom') {
    const toast = await this.toastController.create({
      message: message,
      duration: 2000,
      position: position ?? 'top',
    });
    await toast.present();
  }


  summaryData: Summary = {
    totalExpense: 3974,
    totalPeople: 5,
    perHead: 794.8,
    PersonSummary: [
      { name: 'Amit', balance: -794.8 },
      { name: 'Rohit', balance: -794.8 },
      { name: 'Neha', balance: -794.8 },
      { name: 'Pooja', balance: -794.8 },
      { name: 'Mayank', balance: +3179.2 }
    ]
  }

  totalExpense = 3974;
  totalPeople = 5;
  perHead = 794.8;
  balances = [
    { name: 'Amit', balance: -794.8 },
    { name: 'Rohit', balance: -794.8 },
    { name: 'Neha', balance: -794.8 },
    { name: 'Pooja', balance: -794.8 },
    { name: 'Mayank', balance: +3179.2 }
  ]
}
