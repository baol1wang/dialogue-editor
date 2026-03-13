import React, { useEffect, useState } from 'react';
import { useEditorStore } from '@/store/editorStore';
import { Users, User, Wifi, Clock, MapPin } from 'lucide-react';

const UserPresence: React.FC = () => {
  const { onlineUsers, userId } = useEditorStore();
  const [currentTime, setCurrentTime] = useState(new Date());

  // 更新时间
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    
    return () => clearInterval(timer);
  }, []);

  // 格式化时间
  const formatTime = (timestamp: number) => {
    const diff = Date.now() - timestamp;
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    
    if (seconds < 60) return '刚刚';
    if (minutes < 60) return `${minutes}分钟前`;
    if (hours < 24) return `${hours}小时前`;
    return `${Math.floor(hours / 24)}天前`;
  };

  // 获取用户状态文本
  const getUserStatus = (user: any) => {
    if (user.nodeId) return `编辑节点: ${user.nodeId}`;
    if (user.paragraphId) return `浏览段落: ${user.paragraphId}`;
    return '在线';
  };

  // 获取用户状态颜色
  const getUserStatusColor = (user: any) => {
    if (user.nodeId) return 'bg-green-100 text-green-700';
    if (user.paragraphId) return 'bg-blue-100 text-blue-700';
    return 'bg-gray-100 text-gray-700';
  };

  const users = Array.from(onlineUsers.values());
  const currentUser = users.find(u => u.userId === userId);
  const otherUsers = users.filter(u => u.userId !== userId);

  return (
    <div className="user-presence">
      <div className="flex items-center gap-2 mb-4">
        <Users className="w-5 h-5 text-gray-500" />
        <h3 className="text-lg font-medium text-gray-800">在线用户</h3>
        <span className="ml-auto text-sm text-gray-500">
          {users.length} 人在线
        </span>
      </div>

      {/* 当前用户 */}
      {currentUser && (
        <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="relative">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-medium"
                style={{ backgroundColor: currentUser.color }}
              >
                {currentUser.userName.charAt(0)}
              </div>
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
            </div>
            <div className="flex-1">
              <div className="font-medium text-gray-800">{currentUser.userName}</div>
              <div className="text-sm text-gray-600">我</div>
            </div>
          </div>
          
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-gray-400" />
              <span className="text-gray-700">{getUserStatus(currentUser)}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-gray-400" />
              <span className="text-gray-700">
                活跃: {formatTime(currentUser.lastActive)}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 其他用户 */}
      <div className="space-y-3">
        {otherUsers.length > 0 ? (
          otherUsers.map((user) => (
            <div
              key={user.userId}
              className="p-3 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium"
                    style={{ backgroundColor: user.color }}
                  >
                    {user.userName.charAt(0)}
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <div className="font-medium text-gray-800 truncate">
                      {user.userName}
                    </div>
                    <span className="text-xs text-gray-500">
                      {formatTime(user.lastActive)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-xs px-2 py-0.5 rounded ${getUserStatusColor(user)}`}>
                      {getUserStatus(user)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-6 text-gray-500">
            <User className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p className="text-sm">暂无其他在线用户</p>
          </div>
        )}
      </div>

      {/* 连接状态 */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <Wifi className="w-4 h-4 text-green-500" />
            <span className="text-gray-700">连接正常</span>
          </div>
          <div className="text-gray-500">
            {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserPresence;