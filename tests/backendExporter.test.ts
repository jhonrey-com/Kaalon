import { describe, expect, it } from 'vitest';
import { detectBackendStack } from '../src/core/backendAdapters';
import { compileBackendBundle } from '../src/core/backendExporter';
import { createBlockNode } from '../src/core/blocks';
import { createEmptyProject, KaalonStore } from '../src/core/state';

describe('Backend Frameworks Exporter & Stack Detection', () => {
  it('compiles PHP 8, Laravel Blade, Ruby on Rails, Sinatra, FastAPI, Express, and Go bundles with shared header/footer', () => {
    const store = new KaalonStore(createEmptyProject('MultiStackApp'));
    const header = createBlockNode('navbar-pro')!;
    const hero = createBlockNode('hero-centered')!;
    const footer = createBlockNode('footer-columns')!;
    store.insertNode(header);
    store.insertNode(hero);
    store.insertNode(footer);

    const homeId = store.getState().project.pages[0].id;
    store.setSharedRegion('header', {
      sourcePageId: homeId,
      sourceNodeId: header.id,
      scope: 'all',
      pageIds: [],
      locked: true,
    });
    store.setSharedRegion('footer', {
      sourcePageId: homeId,
      sourceNodeId: footer.id,
      scope: 'all',
      pageIds: [],
      locked: true,
    });
    store.addPage('Pricing');
    const project = store.getState().project;

    const php = compileBackendBundle(project, 'php');
    expect(php['includes/header.php']).toContain('<header');
    expect(php['includes/footer.php']).toContain('<footer');
    expect(php['public/index.php']).toContain("require __DIR__ . '/../includes/header.php'");
    expect(php['public/pricing.php']).toBeTruthy();
    expect(php['public/api/handler.php']).toContain('application/json');

    const laravel = compileBackendBundle(project, 'laravel');
    expect(laravel['resources/views/partials/header.blade.php']).toContain('<header');
    expect(laravel['resources/views/partials/footer.blade.php']).toContain('<footer');
    expect(laravel['resources/views/layouts/app.blade.php']).toContain("@include('partials.header')");
    expect(laravel['resources/views/pages/pricing.blade.php']).toContain("@extends('layouts.app')");
    expect(laravel['routes/web.php']).toContain("Route::get('/pricing'");
    expect(laravel['app/Http/Controllers/ApiController.php']).toContain('JsonResponse');

    const rails = compileBackendBundle(project, 'ruby-rails');
    expect(rails['app/views/shared/_header.html.erb']).toContain('<header');
    expect(rails['app/views/shared/_footer.html.erb']).toContain('<footer');
    expect(rails['app/views/layouts/application.html.erb']).toContain('<%= render "shared/header" %>');
    expect(rails['config/routes.rb']).toContain('get "/pricing"');
    expect(rails['Gemfile']).toContain('gem "rails"');

    const sinatra = compileBackendBundle(project, 'ruby-sinatra');
    expect(sinatra['app.rb']).toContain('require "sinatra"');
    expect(sinatra['views/pricing.erb']).toBeTruthy();

    const fastapi = compileBackendBundle(project, 'python-fastapi');
    expect(fastapi['main.py']).toContain('FastAPI()');
    expect(fastapi['templates/index.html']).toBeTruthy();

    const express = compileBackendBundle(project, 'node-express');
    expect(express['server.mjs']).toContain("import express from 'express'");
    expect(express['public/index.html']).toBeTruthy();

    const goBundle = compileBackendBundle(project, 'go-http');
    expect(goBundle['main.go']).toContain('http.ListenAndServe');
    expect(goBundle['static/index.html']).toBeTruthy();
  });

  it('detects Laravel, PHP, Ruby on Rails, and Sinatra stacks accurately', () => {
    expect(detectBackendStack({ artisan: '', 'composer.json': '{"require":{"laravel/framework":"^11"}}' }).kind).toBe('laravel');
    expect(detectBackendStack({ 'public/index.php': '<?php' }).kind).toBe('php');
    expect(detectBackendStack({ Gemfile: 'gem "rails", "~> 7.2"', 'config/routes.rb': '' })).toMatchObject({
      kind: 'ruby',
      framework: 'Ruby on Rails',
    });
    expect(detectBackendStack({ Gemfile: 'gem "sinatra"', 'app.rb': '' })).toMatchObject({
      kind: 'ruby',
      framework: 'Sinatra',
    });
  });
});
