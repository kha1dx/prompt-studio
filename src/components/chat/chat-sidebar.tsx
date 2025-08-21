"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuthContext } from "@/components/auth/auth-provider";
import { useChatStore } from "@/stores/chat-store";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Search,
  Plus,
  Star,
  Archive,
  MoreHorizontal,
  MessageSquare,
  Settings,
  Moon,
  Sun,
  X,
  Edit,
  Trash,
  Copy,
  Sparkles,
  Clock,
  Filter,
  SortDesc,
  ChevronDown,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";

interface ChatSidebarProps {
  className?: string;
  onCreateConversation?: () => void;
}

type SortOption = "recent" | "alphabetical" | "starred";

export function ChatSidebar({
  className,
  onCreateConversation,
}: ChatSidebarProps) {
  const { user, profile } = useAuthContext();
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showRenameDialog, setShowRenameDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedConversation, setSelectedConversation] = useState<
    string | null
  >(null);
  const [renameTitle, setRenameTitle] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("recent");
  const [contextMenuPosition, setContextMenuPosition] = useState<{
    x: number;
    y: number;
  } | null>(null);
  const [contextMenuConversationId, setContextMenuConversationId] = useState<
    string | null
  >(null);

  const {
    conversations,
    activeConversationId,
    uiState,
    getFilteredConversations,
    setActiveConversation,
    setSearchQuery,
    setActiveTab,
    toggleLeftSidebar,
    markAsRead,
    starConversation,
    archiveConversation,
  } = useChatStore();

  const filteredConversations = getFilteredConversations();

  // Sort conversations based on selected option
  const sortedConversations = [...filteredConversations].sort((a, b) => {
    switch (sortBy) {
      case "alphabetical":
        return a.title.localeCompare(b.title);
      case "starred":
        if (a.isStarred && !b.isStarred) return -1;
        if (!a.isStarred && b.isStarred) return 1;
        return (
          new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
        );
      case "recent":
      default:
        return (
          new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
        );
    }
  });

  useEffect(() => {
    // Load conversations from API here
    // This will be implemented when integrating with existing conversation service
  }, []);

  // Handle right-click context menu
  const handleContextMenu = useCallback(
    (e: React.MouseEvent, conversationId: string) => {
      e.preventDefault();
      setContextMenuPosition({ x: e.clientX, y: e.clientY });
      setContextMenuConversationId(conversationId);
    },
    []
  );

  // Close context menu when clicking outside
  useEffect(() => {
    const handleClickOutside = () => {
      setContextMenuPosition(null);
      setContextMenuConversationId(null);
    };

    if (contextMenuPosition) {
      document.addEventListener("click", handleClickOutside);
      return () => document.removeEventListener("click", handleClickOutside);
    }
  }, [contextMenuPosition]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd/Ctrl + N to create new conversation
      if ((e.metaKey || e.ctrlKey) && e.key === "n") {
        e.preventDefault();
        onCreateConversation?.();
      }

      // Cmd/Ctrl + Shift + S to toggle sidebar
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key === "S") {
        e.preventDefault();
        toggleLeftSidebar();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onCreateConversation, toggleLeftSidebar]);

  const handleConversationClick = async (conversationId: string) => {
    setActiveConversation(conversationId);
    markAsRead(conversationId);
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 1) {
      return "now";
    } else if (diffInHours < 24) {
      return formatDistanceToNow(date, { addSuffix: false });
    } else {
      return date.toLocaleDateString();
    }
  };

  const getConversationPreview = (conversation: any) => {
    if (conversation.lastMessage) {
      return conversation.lastMessage.content.length > 50
        ? conversation.lastMessage.content.substring(0, 50) + "..."
        : conversation.lastMessage.content;
    }
    return "Start a new conversation...";
  };

  const handleRenameConversation = (
    conversationId: string,
    currentTitle: string
  ) => {
    setSelectedConversation(conversationId);
    setRenameTitle(currentTitle);
    setShowRenameDialog(true);
  };

  const confirmRename = async () => {
    if (!selectedConversation || !user || !renameTitle.trim()) return;

    try {
      const response = await fetch(
        `/api/conversations/${selectedConversation}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: user.id,
            title: renameTitle,
          }),
        }
      );

      if (response.ok) {
        // Update the conversation in the store
        const conversations = useChatStore.getState().conversations;
        const updatedConversations = conversations.map((conv) =>
          conv.id === selectedConversation
            ? { ...conv, title: renameTitle }
            : conv
        );
        useChatStore.getState().setConversations(updatedConversations);
        setShowRenameDialog(false);
        setSelectedConversation(null);
        setRenameTitle("");
      }
    } catch (error) {
      console.error("Error renaming conversation:", error);
    }
  };

  const handleDeleteConversation = (conversationId: string) => {
    setSelectedConversation(conversationId);
    setShowDeleteDialog(true);
  };

  const confirmDelete = async () => {
    if (!selectedConversation || !user) return;

    try {
      const response = await fetch(
        `/api/conversations/${selectedConversation}?userId=${user.id}`,
        {
          method: "DELETE",
        }
      );

      if (response.ok) {
        // Remove conversation from store
        useChatStore.getState().deleteConversation(selectedConversation);
        setShowDeleteDialog(false);
        setSelectedConversation(null);
      }
    } catch (error) {
      console.error("Error deleting conversation:", error);
    }
  };

  return (
    <div
      className={cn(
        "relative flex flex-col h-full w-80 bg-gradient-to-b from-slate-50 to-white border-r border-slate-200/60 shadow-sm",
        isDarkMode && "from-slate-900 to-slate-800 border-slate-700/60",
        className
      )}
    >
      {/* Modern Header with Gradient */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-90" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/10" />

        <div className="relative flex items-center justify-between p-6 text-white">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 backdrop-blur-sm rounded-xl">
              <MessageSquare className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-bold text-lg">Conversations</h2>
              <p className="text-white/80 text-sm">
                {conversations.filter((c) => !c.isArchived).length} active chats
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={onCreateConversation}
              className="h-9 w-9 p-0 bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur-sm"
              title="Start new conversation"
            >
              <Plus className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleLeftSidebar}
              className="h-9 w-9 p-0 bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur-sm lg:hidden"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Enhanced Search with Filters */}
      <div className="p-4 space-y-3 border-b border-slate-200/60">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search conversations..."
            value={uiState.searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-4 bg-white/50 backdrop-blur-sm border-slate-200/60 focus:border-indigo-300 focus:ring-indigo-200"
          />
        </div>

        {/* Sort Options */}
        <div className="flex items-center justify-between">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="h-8 text-xs bg-white/50 backdrop-blur-sm border-slate-200/60"
              >
                <SortDesc className="h-3 w-3 mr-2" />
                Sort: {sortBy.charAt(0).toUpperCase() + sortBy.slice(1)}
                <ChevronDown className="h-3 w-3 ml-2" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-40">
              <DropdownMenuItem onClick={() => setSortBy("recent")}>
                <Clock className="h-4 w-4 mr-2" />
                Recent
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortBy("alphabetical")}>
                <Filter className="h-4 w-4 mr-2" />
                Alphabetical
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortBy("starred")}>
                <Star className="h-4 w-4 mr-2" />
                Starred First
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Enhanced Tabs */}
      <div className="px-4 py-3 border-b border-slate-200/60">
        <Tabs
          value={uiState.activeTab}
          onValueChange={(value: any) => setActiveTab(value)}
        >
          <TabsList className="grid w-full grid-cols-3 bg-slate-100/80 backdrop-blur-sm">
            <TabsTrigger
              value="all"
              className="text-xs font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm"
            >
              All
              <Badge
                variant="secondary"
                className="ml-2 text-xs bg-slate-200 text-slate-700"
              >
                {conversations.filter((c) => !c.isArchived).length}
              </Badge>
            </TabsTrigger>
            <TabsTrigger
              value="starred"
              className="text-xs font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm"
            >
              <Star className="h-3 w-3 mr-1" />
              Starred
              <Badge
                variant="secondary"
                className="ml-2 text-xs bg-yellow-100 text-yellow-700"
              >
                {
                  conversations.filter((c) => c.isStarred && !c.isArchived)
                    .length
                }
              </Badge>
            </TabsTrigger>
            <TabsTrigger
              value="archived"
              className="text-xs font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm"
            >
              <Archive className="h-3 w-3 mr-1" />
              Archive
              <Badge
                variant="secondary"
                className="ml-2 text-xs bg-slate-200 text-slate-700"
              >
                {conversations.filter((c) => c.isArchived).length}
              </Badge>
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Modern Conversation Cards */}
      <ScrollArea className="flex-1 overflow-y-auto">
        <div className="space-y-2 p-3">
          {sortedConversations.length === 0 ? (
            <div className="p-8 text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full flex items-center justify-center">
                <MessageSquare className="h-8 w-8 text-indigo-500" />
              </div>
              <h3 className="font-medium text-slate-900 mb-2">
                {uiState.searchQuery
                  ? "No conversations found"
                  : "No conversations yet"}
              </h3>
              <p className="text-sm text-slate-500 mb-4">
                {uiState.searchQuery
                  ? "Try adjusting your search terms"
                  : "Start a new conversation to get started"}
              </p>
              {!uiState.searchQuery && (
                <Button
                  onClick={onCreateConversation}
                  size="sm"
                  className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  New Conversation
                </Button>
              )}
            </div>
          ) : (
            sortedConversations.map((conversation) => (
              <div
                key={conversation.id}
                onClick={() => handleConversationClick(conversation.id)}
                onContextMenu={(e) => handleContextMenu(e, conversation.id)}
                className={cn(
                  "group relative overflow-hidden rounded-xl cursor-pointer transition-all duration-200 transform hover:scale-[1.02] hover:shadow-lg",
                  "bg-white/80 backdrop-blur-sm border border-slate-200/60",
                  "hover:bg-white hover:border-indigo-200 hover:shadow-indigo-100/50",
                  activeConversationId === conversation.id &&
                    "bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-300 shadow-lg shadow-indigo-100/50 scale-[1.02]",
                  isDarkMode &&
                    "bg-slate-800/80 border-slate-700/60 hover:bg-slate-800 hover:border-indigo-400"
                )}
              >
                {/* Card Content */}
                <div className="p-4">
                  {/* Header Row */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    {/* Avatar and Status */}
                    <div className="relative flex-shrink-0">
                      <div className="relative">
                        <Avatar className="h-10 w-10 ring-2 ring-white shadow-sm">
                          <AvatarImage
                            src="/ai-avatar.svg"
                            alt="AI Assistant"
                          />
                          <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-sm font-medium">
                            AI
                          </AvatarFallback>
                        </Avatar>
                        {/* Online Status Indicator */}
                        <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 bg-green-400 border-2 border-white rounded-full shadow-sm" />
                      </div>

                      {/* Unread Badge */}
                      {conversation.unreadCount > 0 && (
                        <div className="absolute -top-1 -right-1 h-5 w-5 bg-gradient-to-r from-red-500 to-pink-500 rounded-full flex items-center justify-center shadow-lg">
                          <span className="text-xs text-white font-bold">
                            {conversation.unreadCount > 9
                              ? "9+"
                              : conversation.unreadCount}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Actions and Time */}
                    <div className="flex items-start gap-2 flex-shrink-0">
                      {/* Star Badge */}
                      {conversation.isStarred && (
                        <div className="p-1 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full shadow-sm">
                          <Star className="h-3 w-3 text-white fill-current" />
                        </div>
                      )}

                      {/* Time */}
                      <span className="text-xs text-slate-500 font-medium bg-slate-100/80 px-2 py-1 rounded-full">
                        {formatTime(conversation.updated_at)}
                      </span>

                      {/* More Actions */}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0 opacity-0 group-hover:opacity-100 transition-opacity bg-white/80 hover:bg-white border border-slate-200/60 shadow-sm"
                            onClick={(e) => e.stopPropagation()}
                            title="More options"
                          >
                            <MoreHorizontal className="h-3 w-3" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align="end"
                          className="w-48 bg-white/95 backdrop-blur-sm border border-slate-200/60"
                        >
                          <DropdownMenuItem
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRenameConversation(
                                conversation.id,
                                conversation.title
                              );
                            }}
                            className="flex items-center gap-2"
                          >
                            <Edit className="h-4 w-4" />
                            Rename
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={(e) => {
                              e.stopPropagation();
                              starConversation(conversation.id);
                            }}
                            className="flex items-center gap-2"
                          >
                            <Star
                              className={cn(
                                "h-4 w-4",
                                conversation.isStarred &&
                                  "fill-current text-yellow-500"
                              )}
                            />
                            {conversation.isStarred ? "Unstar" : "Star"}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={(e) => {
                              e.stopPropagation();
                              archiveConversation(conversation.id);
                            }}
                            className="flex items-center gap-2"
                          >
                            <Archive className="h-4 w-4" />
                            {conversation.isArchived ? "Unarchive" : "Archive"}
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={(e) => {
                              e.stopPropagation();
                              navigator.clipboard.writeText(conversation.title);
                            }}
                            className="flex items-center gap-2"
                          >
                            <Copy className="h-4 w-4" />
                            Copy Title
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteConversation(conversation.id);
                            }}
                            className="text-red-600 focus:text-red-600 flex items-center gap-2"
                          >
                            <Trash className="h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>

                  {/* Title */}
                  <h4
                    className={cn(
                      "font-semibold text-sm leading-tight mb-2 line-clamp-2",
                      conversation.unreadCount > 0
                        ? "text-slate-900"
                        : "text-slate-700",
                      activeConversationId === conversation.id &&
                        "text-indigo-900"
                    )}
                  >
                    {conversation.title}
                  </h4>

                  {/* Preview */}
                  <p
                    className={cn(
                      "text-xs leading-relaxed line-clamp-2 mb-3",
                      conversation.unreadCount > 0
                        ? "text-slate-600 font-medium"
                        : "text-slate-500"
                    )}
                  >
                    {getConversationPreview(conversation)}
                  </p>

                  {/* Footer */}
                  <div className="flex items-center justify-between">
                    {/* Category Badge */}
                    {conversation.category && (
                      <Badge
                        variant="outline"
                        className="text-xs bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-200 text-indigo-700"
                      >
                        {conversation.category}
                      </Badge>
                    )}

                    {/* Activity Indicator */}
                    <div className="flex items-center gap-1">
                      <div className="h-1.5 w-1.5 bg-green-400 rounded-full animate-pulse" />
                      <span className="text-xs text-slate-400">Active</span>
                    </div>
                  </div>
                </div>

                {/* Active Conversation Indicator */}
                {activeConversationId === conversation.id && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-indigo-500 to-purple-600 rounded-r-full" />
                )}

                {/* Hover Gradient Effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
              </div>
            ))
          )}
        </div>
      </ScrollArea>

      {/* Enhanced User Profile Footer */}
      <div className="border-t border-slate-200/60 bg-white/80 backdrop-blur-sm">
        <div className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="relative">
                <Avatar className="h-10 w-10 ring-2 ring-white shadow-sm">
                  <AvatarImage
                    src={profile?.avatar_url}
                    alt={profile?.full_name}
                  />
                  <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-sm font-medium">
                    {profile?.full_name?.charAt(0) ||
                      user?.email?.charAt(0) ||
                      "U"}
                  </AvatarFallback>
                </Avatar>
                <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 bg-green-400 border-2 border-white rounded-full" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900 truncate">
                  {profile?.full_name || "User"}
                </p>
                <p className="text-xs text-slate-500 truncate">{user?.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-1 flex-shrink-0">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsDarkMode(!isDarkMode)}
                className="h-9 w-9 p-0 bg-slate-100/80 hover:bg-slate-200/80 border border-slate-200/60"
                title={
                  isDarkMode ? "Switch to light mode" : "Switch to dark mode"
                }
              >
                {isDarkMode ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-9 w-9 p-0 bg-slate-100/80 hover:bg-slate-200/80 border border-slate-200/60"
                title="Settings"
              >
                <Settings className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Usage Stats */}
          <div className="mt-3 p-2 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg border border-indigo-100">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-600">Monthly usage</span>
              <span className="font-medium text-indigo-600">2.4k / 10k</span>
            </div>
            <div className="mt-1 h-1.5 bg-slate-200 rounded-full overflow-hidden">
              <div className="h-full w-1/4 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full" />
            </div>
          </div>
        </div>
      </div>

      {/* Context Menu */}
      {contextMenuPosition && contextMenuConversationId && (
        <div
          className="fixed z-50 bg-white/95 backdrop-blur-sm border border-slate-200/60 rounded-lg shadow-xl py-1 min-w-[160px]"
          style={{
            left: `${contextMenuPosition.x}px`,
            top: `${contextMenuPosition.y}px`,
          }}
        >
          <button
            onClick={() => {
              const conversation = conversations.find(
                (c) => c.id === contextMenuConversationId
              );
              if (conversation) {
                handleRenameConversation(conversation.id, conversation.title);
              }
              setContextMenuPosition(null);
            }}
            className="w-full text-left px-3 py-2 text-sm hover:bg-slate-100 flex items-center gap-2"
          >
            <Edit className="h-4 w-4" />
            Rename
          </button>
          <button
            onClick={() => {
              if (contextMenuConversationId) {
                starConversation(contextMenuConversationId);
              }
              setContextMenuPosition(null);
            }}
            className="w-full text-left px-3 py-2 text-sm hover:bg-slate-100 flex items-center gap-2"
          >
            <Star className="h-4 w-4" />
            {conversations.find((c) => c.id === contextMenuConversationId)
              ?.isStarred
              ? "Unstar"
              : "Star"}
          </button>
          <button
            onClick={() => {
              if (contextMenuConversationId) {
                archiveConversation(contextMenuConversationId);
              }
              setContextMenuPosition(null);
            }}
            className="w-full text-left px-3 py-2 text-sm hover:bg-slate-100 flex items-center gap-2"
          >
            <Archive className="h-4 w-4" />
            Archive
          </button>
          <div className="border-t border-slate-200 my-1" />
          <button
            onClick={() => {
              if (contextMenuConversationId) {
                handleDeleteConversation(contextMenuConversationId);
              }
              setContextMenuPosition(null);
            }}
            className="w-full text-left px-3 py-2 text-sm hover:bg-red-50 text-red-600 flex items-center gap-2"
          >
            <Trash className="h-4 w-4" />
            Delete
          </button>
        </div>
      )}

      {/* Enhanced Rename Dialog */}
      <Dialog open={showRenameDialog} onOpenChange={setShowRenameDialog}>
        <DialogContent className="bg-white/95 backdrop-blur-sm border border-slate-200/60">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className="h-5 w-5 text-indigo-600" />
              Rename Conversation
            </DialogTitle>
            <DialogDescription>
              Give your conversation a memorable name that reflects its content.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Input
              value={renameTitle}
              onChange={(e) => setRenameTitle(e.target.value)}
              placeholder="Enter conversation title..."
              className="bg-white/50 backdrop-blur-sm border-slate-200/60 focus:border-indigo-300 focus:ring-indigo-200"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  confirmRename();
                }
              }}
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowRenameDialog(false)}
              className="bg-white/50 backdrop-blur-sm border-slate-200/60"
            >
              Cancel
            </Button>
            <Button
              onClick={confirmRename}
              disabled={!renameTitle.trim()}
              className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700"
            >
              <Edit className="h-4 w-4 mr-2" />
              Rename
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Enhanced Delete Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="bg-white/95 backdrop-blur-sm border border-slate-200/60">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <Trash className="h-5 w-5" />
              Delete Conversation
            </DialogTitle>
            <DialogDescription>
              This action cannot be undone. This will permanently delete the
              conversation and all its messages.
            </DialogDescription>
          </DialogHeader>
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center gap-2 text-red-800">
              <div className="h-2 w-2 bg-red-500 rounded-full" />
              <span className="font-medium text-sm">
                This is a destructive action
              </span>
            </div>
            <p className="text-red-700 text-sm mt-1">
              All messages, attachments, and conversation history will be lost
              forever.
            </p>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
              className="bg-white/50 backdrop-blur-sm border-slate-200/60"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDelete}
              className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700"
            >
              <Trash className="h-4 w-4 mr-2" />
              Delete Forever
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
