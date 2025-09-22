import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { WidgetModel } from '../../models/widget-model';

export interface WidgetSettingsData {
  widget: WidgetModel;
  settingsTemplate?: string;
  settingsController?: any;
}

@Component({
  selector: 'ng-dashboard-widget-settings-modal',
  standalone: false,
  templateUrl: './widget-settings-modal.component.html',
  styleUrls: ['./widget-settings-modal.component.scss']
})
export class WidgetSettingsModalComponent implements OnInit {
  public widget: WidgetModel;
  public settingsForm: any = {};

  constructor(
    public dialogRef: MatDialogRef<WidgetSettingsModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: WidgetSettingsData
  ) {
    this.widget = data.widget;
  }

  ngOnInit(): void {
    this.settingsForm = {
      title: this.widget.title,
      ...this.widget.attrs
    };
  }

  public onSave(): void {
    this.widget.setTitle(this.settingsForm.title);
    if (this.settingsForm.title !== this.widget.title) {
      this.widget.attrs = { ...this.widget.attrs, ...this.settingsForm };
    }
    
    this.dialogRef.close({
      result: 'save',
      widget: this.widget,
      settings: this.settingsForm
    });
  }

  public onCancel(): void {
    this.dialogRef.close({
      result: 'cancel'
    });
  }
}
