import { Injectable, ExecutionContext } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { ThrottlerGuard } from '@nestjs/throttler';

@Injectable()
export class CustomThrottlerGuard extends ThrottlerGuard {
  getRequestResponse(context: ExecutionContext) {
    const type = context.getType<'http' | 'graphql'>();
    
    if (type === 'http') {
      const httpContext = context.switchToHttp();
      return { req: httpContext.getRequest(), res: httpContext.getResponse() };
    }
    
    // GraphQL context
    try {
      const gqlContext = GqlExecutionContext.create(context);
      const ctx = gqlContext.getContext();
      if (ctx?.req && ctx?.res) {
        return { req: ctx.req, res: ctx.res };
      }
    } catch (e) {
      // Se não conseguir criar o contexto GraphQL, tenta HTTP como fallback
    }
    
    // Fallback para HTTP
    const httpContext = context.switchToHttp();
    return { req: httpContext.getRequest(), res: httpContext.getResponse() };
  }
}

