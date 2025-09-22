export abstract class WidgetDataModel {
  protected widget: any;
  protected scope: any;

  constructor() {}

  public setup(widget: any, scope: any): void {
    this.widget = widget;
    this.scope = scope;
    this.init();
  }

  public updateScope(data: any): void {
    if (this.scope && data) {
      Object.assign(this.scope, data);
    }
  }

  protected abstract init(): void;

  public destroy(): void {
  }
}
