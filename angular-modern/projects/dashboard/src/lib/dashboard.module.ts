import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';

import { DashboardComponent } from './components/dashboard/dashboard.component';
import { WidgetComponent } from './components/widget/widget.component';
import { WidgetSettingsModalComponent } from './components/widget-settings-modal/widget-settings-modal.component';
import { DashboardStateService } from './services/dashboard-state.service';

@NgModule({
  declarations: [
    DashboardComponent,
    WidgetComponent,
    WidgetSettingsModalComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    DragDropModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule
  ],
  exports: [
    DashboardComponent,
    WidgetComponent,
    WidgetSettingsModalComponent
  ],
  providers: [
    DashboardStateService
  ]
})
export class DashboardModule { }
