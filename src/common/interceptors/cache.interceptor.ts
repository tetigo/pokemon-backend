import { Injectable, ExecutionContext, CallHandler } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { CacheInterceptor } from '@nestjs/cache-manager';
import { Observable } from 'rxjs';

@Injectable()
export class CustomCacheInterceptor extends CacheInterceptor {
  protected getRequest(context: ExecutionContext) {
    const type = context.getType<'http' | 'graphql'>();
    
    if (type === 'http') {
      return context.switchToHttp().getRequest();
    }
    
    // GraphQL context
    try {
      const gqlContext = GqlExecutionContext.create(context);
      const ctx = gqlContext.getContext();
      
      // Verifica se o request existe e tem método
      if (ctx?.req && typeof ctx.req.method === 'string') {
        return ctx.req;
      }
    } catch (e) {
      // Se não conseguir criar o contexto GraphQL, continua
    }
    
    // Fallback: tenta obter do contexto HTTP
    try {
      const httpRequest = context.switchToHttp().getRequest();
      if (httpRequest && typeof httpRequest.method === 'string') {
        return httpRequest;
      }
    } catch {
      // Se não conseguir, continua
    }
    
    // Último recurso: retorna um objeto mock válido para evitar erro
    return { method: 'GET', url: '/graphql' } as any;
  }
}

