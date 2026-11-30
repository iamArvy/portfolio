import type { Component } from "vue";

export interface NavItem {
  to: string;
  label: string;
  icon: string;
  keywords?: string;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}