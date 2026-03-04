import { Module } from '@nestjs/common';
import { WebRTCService } from './webrtc.service';
import { WebRTCGateway } from './webrtc.gateway';
import { WebRTCExecutor } from './webrtc.executor';

/**
 * WebRTC Audio Module
 *
 * Provides WebSocket-based audio streaming with AWS Lambda processing.
 * Components:
 * - WebRTCService: Session management & Lambda invocation
 * - WebRTCGateway: WebSocket signaling endpoint
 * - WebRTCExecutor: Workflow node executor
 */
@Module({
    providers: [WebRTCService, WebRTCGateway, WebRTCExecutor],
    exports: [WebRTCService, WebRTCExecutor],
})
export class WebRTCModule { }
