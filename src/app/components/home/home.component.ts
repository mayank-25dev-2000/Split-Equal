import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { ToastController } from '@ionic/angular/standalone';
interface PersonSummary {
  name: string;
  balance: number;
  amount: number;
}
interface SettlementSummary {
  from: string;
  to: string;
  amount: number;
}
interface Summary {
  totalExpense?: number;

  peopleCount?: number;
  perHead?: number;
  personSummary?: PersonSummary[];
  settlements?: SettlementSummary[];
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
    // this.records = this.generateDummyRecords(100);

    this.getfilterUser();
    this.getRecords()
  }
  private getRecords() {
    const records = localStorage.getItem('records') ?? ''
    this.records = JSON.parse(records)
    this.getfilterRecords()
    this.getSummary()
  }
  private getSummary() {
    const summary = this.calculateTripSettlement(this.records);
    this.summaryData = summary
    console.log(summary);

    // const total = this.getTotalExpenditure(this.records)
    // const perHeadCost = total / 2;
    // const totalPeople = this.users.length;
    // const perPersonPayer = this.getPersonSummary(this.records)
    // const summary = {
    //   totalExpense: total,
    //   totalPeople: totalPeople,
    //   perHead: perHeadCost,
    //   PersonSummary: perPersonPayer
    // }
    // // this.summaryData = summary
    // console.log(summary, this.records);
  }
  calculateTripSettlement(records: any[]) {
    // unique people
    const users = [...new Set(records.map(r => r.name))];
    const peopleCount = users.length;

    // 1️⃣ Total expense
    const totalExpense = records.reduce((sum, r) => sum + r.paid, 0);

    // 2️⃣ Per head
    const perHead = +(totalExpense / peopleCount).toFixed(2);

    // 3️⃣ Total paid by each person
    const paidByUser: any = {};
    records.forEach(r => {
      paidByUser[r.name] = (paidByUser[r.name] || 0) + r.paid;
    });

    // 4️⃣ Person summary (+ / -)
    const personSummary = users.map(name => {
      const paid = paidByUser[name] || 0;
      const diff = +(paid - perHead).toFixed(2);

      return {
        name,
        paid,
        status: diff > 0 ? 'PLUS' : diff < 0 ? 'MINUS' : 'SETTLED',
        amount: Math.abs(diff), // kitna + ya -
        balance: diff           // actual + / -
      };
    });

    // 5️⃣ Creditors & Debtors
    const creditors = personSummary
      .filter(p => p.balance > 0)
      .map(p => ({ ...p }));

    const debtors = personSummary
      .filter(p => p.balance < 0)
      .map(p => ({ ...p }));

    // 6️⃣ Settlement
    const settlements: any[] = [];
    let i = 0, j = 0;

    while (i < debtors.length && j < creditors.length) {
      const debtor = debtors[i];
      const creditor = creditors[j];

      const amount = Math.min(
        Math.abs(debtor.balance),
        creditor.balance
      );

      settlements.push({
        from: debtor.name,
        to: creditor.name,
        amount: +amount.toFixed(2)
      });

      debtor.balance += amount;
      creditor.balance -= amount;

      if (Math.abs(debtor.balance) < 0.01) i++;
      if (Math.abs(creditor.balance) < 0.01) j++;
    }

    return {
      totalExpense: +totalExpense.toFixed(2),
      perHead,
      peopleCount,
      personSummary,   // 👈 yahan clear + / -
      settlements
    };
  }

  // calculateTripSettlement(records: any[]) {
  //   const peopleCount = [...new Set(records.map(r => r.name))]?.length;

  //   // 1️⃣ Total expense
  //   const totalExpense = records.reduce((sum, r) => sum + r.paid, 0);

  //   // 2️⃣ Per head share
  //   const perHead = totalExpense / peopleCount;

  //   // 3️⃣ Total paid by each person
  //   const paidByUser: any = {};
  //   records.forEach(r => {
  //     paidByUser[r.name] = (paidByUser[r.name] || 0) + r.paid;
  //   });

  //   // 4️⃣ Balance calculation (+ / -)
  //   const balances = Object.keys(paidByUser).map(name => ({
  //     name,
  //     paid: paidByUser[name],
  //     balance: +(paidByUser[name] - perHead).toFixed(2)
  //   }));

  //   // 5️⃣ Separate creditors & debtors
  //   const creditors = balances.filter(b => b.balance > 0);
  //   const debtors = balances.filter(b => b.balance < 0);

  //   // 6️⃣ Settlement mapping
  //   const settlements: any[] = [];

  //   let i = 0, j = 0;
  //   while (i < debtors.length && j < creditors.length) {
  //     const debtor = debtors[i];
  //     const creditor = creditors[j];

  //     const amount = Math.min(
  //       Math.abs(debtor.balance),
  //       creditor.balance
  //     );

  //     settlements.push({
  //       from: debtor.name,
  //       to: creditor.name,
  //       amount: +amount.toFixed(2)
  //     });

  //     debtor.balance += amount;
  //     creditor.balance -= amount;

  //     if (Math.abs(debtor.balance) < 0.01) i++;
  //     if (Math.abs(creditor.balance) < 0.01) j++;
  //   }

  //   return {
  //     totalExpense: +totalExpense.toFixed(2),
  //     perHead: +perHead.toFixed(2),
  //     PersonSummarybalances,
  //     peopleCount,
  //     settlements
  //   };
  // }

  getPersonSummary(records: any) {
    return this.users?.map((u: any) => {
      return {
        name: u,
        totalPayer: records.reduce((perPersonTotal: any, r: any) => {
          return perPersonTotal + (u === r?.name ? r?.paid : 0);
        }, 0)
      }
    })
  }

  public getTotalExpenditure(records: { paid: number }[]): number {
    return records.reduce((total, record) => {
      return total + (record.paid || 0);
    }, 0);
  }

  getfilterRecords() {
    this.filteredRecords = [...this.records]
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
    const list = localStorage.getItem('userList') ?? ''
    this.users = JSON.parse(list)
    // this.users = [
    //   ...new Set(this.filteredRecords.map(r => r?.name))
    // ];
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
    let newRow = this.recordForm.getRawValue();
    this.records.push(newRow)
    localStorage.setItem('records', JSON.stringify(this.records))
    this.getfilterRecords();
    this.recordForm.reset()
    this.closeModal()

  }
  submitUser() {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched()
      return;
    }
    const name = this.userForm.getRawValue()?.name;
    const trimmedName = name.trim();
    const isDuplicate = this.users.some(
      user => user.toLowerCase() === trimmedName.toLowerCase()
    );
    if (isDuplicate) {
      this.presentToast('User already exists ⚠️')
      return;
    }
    this.users.push(trimmedName);
    localStorage.setItem('userList', JSON.stringify(this.users))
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
  }


}
