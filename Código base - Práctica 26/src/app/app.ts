import { Component } from '@angular/core';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';

@Component({
  selector: 'app-root',
  imports: [IonHeader, IonToolbar, IonTitle, IonContent],
  templateUrl: './app.html',
})
export class App {}
